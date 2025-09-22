import React, { useState, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";

export default function LazyList({ 
  items, 
  renderItem, 
  itemsPerPage = 6,
  loadingComponent = null,
  emptyComponent = null 
}) {
  const [visibleItems, setVisibleItems] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const loaderRef = useRef(null);

  useEffect(() => {
    // Initialize with first page
    loadMoreItems();
  }, [items]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !isLoading) {
          loadMoreItems();
        }
      },
      { threshold: 0.1 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, isLoading, currentPage]);

  const loadMoreItems = () => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);

    // Simulate loading delay for better UX
    setTimeout(() => {
      const startIndex = 0;
      const endIndex = currentPage * itemsPerPage;
      const newVisibleItems = items.slice(startIndex, endIndex);
      
      setVisibleItems(newVisibleItems);
      setHasMore(endIndex < items.length);
      setCurrentPage(prev => prev + 1);
      setIsLoading(false);
    }, 300);
  };

  if (items.length === 0) {
    return emptyComponent || (
      <div className="text-center py-12">
        <div className="text-gray-400 text-lg mb-2">📋</div>
        <p className="text-gray-500">No items to display</p>
      </div>
    );
  }

  return (
    <div>
      <div className="space-y-4">
        {visibleItems.map((item, index) => (
          <div
            key={item.id || index}
            className="opacity-0 animate-fade-in"
            style={{
              animationDelay: `${(index % itemsPerPage) * 100}ms`,
              animationFillMode: 'forwards'
            }}
          >
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      {hasMore && (
        <div
          ref={loaderRef}
          className="flex justify-center py-8"
        >
          {isLoading ? (
            loadingComponent || (
              <div className="flex items-center gap-2 text-gray-500">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Loading more...</span>
              </div>
            )
          ) : (
            <div className="text-gray-400">Scroll to load more</div>
          )}
        </div>
      )}

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}