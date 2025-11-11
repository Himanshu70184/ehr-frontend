// utils/pagination.ts

export interface PaginatedResult<T> {
    data: T[];
    totalPages: number;
  }
  
  export function paginate<T>(
    items: T[],
    currentPage: number,
    itemsPerPage: number
  ): PaginatedResult<T> {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
  
    const data = items.slice(startIndex, endIndex);
    const totalPages = Math.ceil(items.length / itemsPerPage);
  
    return { data, totalPages };
  }
  