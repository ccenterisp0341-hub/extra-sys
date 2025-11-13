
import React from 'react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) {
    return null;
  }

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const pageNumbers = [];
  // Logic to show a limited number of pages, e.g., first, last, current, and neighbors
  const pagesToShow = 5;
  let startPage = Math.max(1, currentPage - Math.floor(pagesToShow / 2));
  let endPage = Math.min(totalPages, startPage + pagesToShow - 1);
  
  if (endPage - startPage + 1 < pagesToShow) {
    startPage = Math.max(1, endPage - pagesToShow + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="flex justify-center items-center mt-6">
      <nav className="flex items-center space-x-2 space-x-reverse" aria-label="Pagination">
        <button
          onClick={handlePrevious}
          disabled={currentPage === 1}
          className="px-3 py-2 bg-[#3C3C3C] text-gray-300 rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          السابق
        </button>

        {startPage > 1 && (
            <>
                <button onClick={() => onPageChange(1)} className="px-4 py-2 bg-[#3C3C3C] text-gray-300 rounded-md hover:bg-gray-700 transition">1</button>
                {startPage > 2 && <span className="text-gray-500">...</span>}
            </>
        )}

        {pageNumbers.map(number => (
          <button
            key={number}
            onClick={() => onPageChange(number)}
            className={`px-4 py-2 rounded-md transition ${
              currentPage === number
                ? 'bg-[#70B62E] text-white font-bold'
                : 'bg-[#3C3C3C] text-gray-300 hover:bg-gray-700'
            }`}
          >
            {number}
          </button>
        ))}

        {endPage < totalPages && (
            <>
                {endPage < totalPages - 1 && <span className="text-gray-500">...</span>}
                <button onClick={() => onPageChange(totalPages)} className="px-4 py-2 bg-[#3C3C3C] text-gray-300 rounded-md hover:bg-gray-700 transition">{totalPages}</button>
            </>
        )}

        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className="px-3 py-2 bg-[#3C3C3C] text-gray-300 rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          التالي
        </button>
      </nav>
    </div>
  );
};