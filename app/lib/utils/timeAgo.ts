// app/lib/utils/timeAgo.ts

/**
 * Calculate time ago from a date string
 * Formula: ΔT = T_current - T_updated_at
 * 
 * @param dateString - ISO date string (e.g., "2026-02-11T21:46:35.894Z")
 * @returns Human-readable time ago string (e.g., "+5 since last week")
 */
export function getTimeAgo(dateString: string): string {
  const now = new Date();
  const then = new Date(dateString);
  
  // ΔT in milliseconds
  const deltaMs = now.getTime() - then.getTime();
  
  // Convert to seconds
  const deltaSeconds = Math.floor(deltaMs / 1000);
  
  // If less than 60 seconds
  if (deltaSeconds < 60) {
    return "Just now";
  }
  
  // If less than 60 minutes
  const deltaMinutes = Math.floor(deltaSeconds / 60);
  if (deltaMinutes < 60) {
    return `${deltaMinutes} minute${deltaMinutes === 1 ? "" : "s"} ago`;
  }
  
  // If less than 24 hours
  const deltaHours = Math.floor(deltaSeconds / 3600);
  if (deltaHours < 24) {
    return `${deltaHours} hour${deltaHours === 1 ? "" : "s"} ago`;
  }
  
  // If less than 7 days
  const deltaDays = Math.floor(deltaSeconds / 86400);
  if (deltaDays < 7) {
    return `${deltaDays} day${deltaDays === 1 ? "" : "s"} ago`;
  }
  
  // 7 days or more
  const deltaWeeks = Math.floor(deltaSeconds / 604800);
  return `${deltaWeeks} week${deltaWeeks === 1 ? "" : "s"} ago`;
}

/**
 * Get count of items created/updated within the last week
 * 
 * @param items - Array of items with updatedAt or createdAt
 * @param dateField - Field name to check ('updatedAt' or 'createdAt')
 * @returns Count of items updated/created in last 7 days
 */
export function getWeeklyChangeCount<T extends Record<string, any>>(
  items: T[],
  dateField: keyof T = 'createdAt' as keyof T
): number {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  return items.filter((item) => {
    const dateValue = item[dateField];
    if (!dateValue) return false;
    
    const itemDate = new Date(dateValue as string);
    return itemDate >= oneWeekAgo;
  }).length;
}