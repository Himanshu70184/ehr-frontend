// src/utils/dateHelpers.ts

/**
 * Convert a date string from "dd-mm-yyyy" to "mm-dd-yyyy"

 */
export const formatToUS = (dateStr: string): string => {
 
  const [day, month, year] = dateStr.split('-');
  console.log('Formatted Date:', `${month}-${day}-${year}`);
  return `${month}-${day}-${year}`;
};

