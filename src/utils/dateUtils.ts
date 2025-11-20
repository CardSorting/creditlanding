/**
 * Date formatting utilities
 */

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });
};

export const getLatestDate = (dateStrings: string[]): string => {
  const dates = dateStrings.map(d => new Date(d));
  const latestDate = new Date(Math.max(...dates.map(d => d.getTime())));
  return formatDate(latestDate.toISOString());
};

