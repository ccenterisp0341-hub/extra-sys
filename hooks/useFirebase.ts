import { useState, useEffect } from 'react';
import { User, LandlineOrder, UserRole, OrderStatus, LineType, Notification } from '../types';
import { auth, db } from '../firebaseConfig';
import { 
    onAuthStateChanged, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut,
    updatePassword
} from 'firebase/auth';
import { 
    collection, 
    query, 
    where, 
    onSnapshot, 
    doc, 
    getDoc,
    setDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    serverTimestamp,
    orderBy,
    writeBatch,
} from 'firebase/firestore';

const formatFirebaseError = (errorCode: string): string => {
    switch (errorCode) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
            return 'اسم المستخدم أو كلمة المرور غير صحيحة.';
        case 'auth/email-already-in-use':
            return 'اسم المستخدم هذا موجود بالفعل.';
        case 'auth/weak-password':
            return 'كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.';
        case 'auth/invalid-email':
            return 'صيغة اسم المستخدم غير صالحة.';
        default:
            return 'حدث خطأ غير متوقع. الرجاء المحاولة مرة أخرى.';
    }
};

export const useFirebase = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<LandlineOrder[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
            const userDocRef = doc(db, 'users', user.uid);
            const userDocSnap = await getDoc(userDocRef);
            if (userDocSnap.exists()) {
              setCurrentUser({ uid: user.uid, ...userDocSnap.data() } as User);
            } else {
              // User exists in Auth but not in Firestore, log them out.
              await signOut(auth);
            }
        } catch (e) {
            console.error("Failed to fetch user data:", e);
            await signOut(auth);
        }
      } else {
        setCurrentUser(null);
        setOrders([]);
        setAllUsers([]);
        setNotifications([]);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    
    // Unsubscribe functions
    let ordersUnsubscribe: () => void = () => {};
    let usersUnsubscribe: () => void = () => {};
    let notificationsUnsubscribe: () => void = () => {};
    
    // Orders Listener
    let ordersQuery;
    if (currentUser.role === UserRole.ADMIN) {
        ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    } else {
        // FIX: The query was failing because the required composite index is still building.
        // To work around this, we remove server-side sorting and sort on the client instead.
        ordersQuery = query(collection(db, 'orders'), where('distributorId', '==', currentUser.uid));
    }
    ordersUnsubscribe = onSnapshot(ordersQuery, (snapshot) => {
        const fetchedOrders = snapshot.docs.map(d => {
            const data = d.data();
            const createdAtISO = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
            return {
                id: d.id, ...data, lineType: data.lineType || LineType.LANDLINE,
                package: data.package || '', createdAt: createdAtISO,
            } as LandlineOrder;
        });
        
        // FIX: If the user is a distributor, sort client-side because we removed server-side ordering.
        if (currentUser.role === UserRole.DISTRIBUTOR) {
            fetchedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
        
        setOrders(fetchedOrders);
    }, (e) => {
        console.error("Orders snapshot error:", e);
    });

    // Admin-only Listeners
    if (currentUser.role === UserRole.ADMIN) {
        const usersQuery = query(collection(db, 'users'));
        usersUnsubscribe = onSnapshot(usersQuery, (snapshot) => {
            const fetchedUsers = snapshot.docs.map(d => ({ uid: d.id, ...d.data() })) as User[];
            setAllUsers(fetchedUsers);
        });

    } else {
        setAllUsers([]);
    }

    // Notifications listener for Distributors
    if (currentUser.role === UserRole.DISTRIBUTOR) {
        // FIX: The "Missing or insufficient permissions" error on this query is caused by a missing composite index.
        // As a workaround, server-side sorting is removed and notifications are sorted on the client.
        // The correct long-term solution is to create the composite index in Firestore:
        // Collection: 'notifications', Fields: distributorId (ASC), createdAt (DESC).
        const notificationsQuery = query(
            collection(db, 'notifications'),
            where('distributorId', '==', currentUser.uid)
            // orderBy('createdAt', 'desc') // Removed to prevent error without index
        );

        notificationsUnsubscribe = onSnapshot(notificationsQuery, (snapshot) => {
            const fetchedNotifications = snapshot.docs.map(d => {
                const data = d.data();
                const createdAtISO = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
                return {
                    id: d.id,
                    ...data,
                    createdAt: createdAtISO,
                } as Notification;
            });
            // Sort client-side as a workaround for the missing Firestore index.
            fetchedNotifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setNotifications(fetchedNotifications);
        }, (e) => {
            console.error("Notifications snapshot error:", e);
        });
    } else {
        setNotifications([]);
    }


    return () => {
        ordersUnsubscribe();
        usersUnsubscribe();
        notificationsUnsubscribe();
    }
  }, [currentUser]);

  const login = async (username: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, `${username}@distributor.system`, password);
    } catch (e: any) {
      throw new Error(formatFirebaseError(e.code));
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const addOrder = async (phoneNumber: string, customerName: string, lineType: LineType, pkg: string) => {
    if (!currentUser) throw new Error("User not authenticated");
    try {
        const commission = 0;
            
        await addDoc(collection(db, 'orders'), {
            phoneNumber, customerName, lineType, package: pkg,
            status: OrderStatus.IN_PROGRESS, 
            commission,
            distributorId: currentUser.uid, distributorName: currentUser.name,
            createdAt: serverTimestamp(),
        });
    } catch (e) {
        console.error("Add order error:", e);
        throw new Error('فشل في إضافة الطلب.');
    }
  };

  const updateOrder = async (updatedOrder: LandlineOrder) => {
    if (!currentUser) throw new Error("User not authenticated");
    try {
      const orderRef = doc(db, 'orders', updatedOrder.id);

      // Handle notifications separately so a permissions failure here doesn't block the order update.
      if (currentUser.role === UserRole.ADMIN) {
        const originalOrder = orders.find(o => o.id === updatedOrder.id);
        if (originalOrder && originalOrder.distributorId !== currentUser.uid) {
          try {
            const notificationsToAdd: { message: string; isRead: boolean }[] = [];

            if (originalOrder.status !== updatedOrder.status) {
              notificationsToAdd.push({
                message: `تم تغيير حالة الطلب للرقم ${updatedOrder.phoneNumber} من "${originalOrder.status}" إلى "${updatedOrder.status}".`,
                isRead: false,
              });
            }

            if (originalOrder.commission !== updatedOrder.commission) {
              notificationsToAdd.push({
                message: `تم تحديث عمولة الطلب للرقم ${updatedOrder.phoneNumber} إلى ${updatedOrder.commission} ج.م.`,
                isRead: false,
              });
            }

            if (notificationsToAdd.length > 0) {
              const batch = writeBatch(db);
              notificationsToAdd.forEach(notif => {
                const newNotifRef = doc(collection(db, 'notifications'));
                batch.set(newNotifRef, {
                  ...notif,
                  distributorId: updatedOrder.distributorId,
                  orderId: updatedOrder.id,
                  orderPhoneNumber: updatedOrder.phoneNumber,
                  createdAt: serverTimestamp(),
                });
              });
              await batch.commit();
            }
          } catch (notificationError) {
            console.error(
              "Failed to create notification. This might be due to security rules, but the order update will proceed.",
              notificationError
            );
          }
        }
      }

      // Only send fields that are meant to be updated by an admin to avoid permission errors.
      const dataToUpdate = {
        status: updatedOrder.status,
        commission: updatedOrder.commission,
      };
      await updateDoc(orderRef, dataToUpdate);
    } catch (e) {
      console.error("Update order error:", e);
      throw new Error('فشل في تحديث الطلب.');
    }
  };
  
  const deleteOrder = async (orderId: string) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await deleteDoc(orderRef);
    } catch (e) {
      console.error("Delete order error:", e);
      throw new Error('فشل في حذف الطلب.');
    }
  };

  const addUser = async (name: string, username: string, password: string, role: UserRole) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, `${username}@distributor.system`, password);
        const newUser: Omit<User, 'uid'> = { name, username, role };
        await setDoc(doc(db, 'users', userCredential.user.uid), newUser);
    } catch (e: any) {
        throw new Error(formatFirebaseError(e.code));
    }
  };
  
  const markNotificationsAsRead = async () => {
    const unreadNotifications = notifications.filter(n => !n.isRead);
    if (unreadNotifications.length === 0 || !currentUser) return;

    try {
        const batch = writeBatch(db);
        unreadNotifications.forEach(notif => {
            const notifRef = doc(db, 'notifications', notif.id);
            batch.update(notifRef, { isRead: true });
        });
        await batch.commit();
    } catch (e) {
        console.error("Failed to mark notifications as read", e);
    }
  };
  
  const changePassword = async (newPassword: string) => {
    if (!auth.currentUser) {
        throw new Error('لا يوجد مستخدم مسجل حالياً.');
    }
    try {
        await updatePassword(auth.currentUser, newPassword);
    } catch (e: any) {
        throw new Error(formatFirebaseError(e.code));
    }
  };

  const deleteNotifications = async () => {
    if (!currentUser || notifications.length === 0) return;

    try {
        const batch = writeBatch(db);
        notifications.forEach(notif => {
            const notifRef = doc(db, 'notifications', notif.id);
            batch.delete(notifRef);
        });
        await batch.commit();
    } catch (e) {
        console.error("Failed to delete notifications", e);
        throw new Error('فشل في حذف الإشعارات.');
    }
  };

  return { currentUser, allUsers, orders, notifications, authLoading, login, logout, addOrder, updateOrder, deleteOrder, addUser, markNotificationsAsRead, changePassword, deleteNotifications };
};