import { useState, useEffect } from "react";

export function useProjectIds() {
  const [projectIds, setProjectIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      // Get any custom created projects from localStorage
      const saved = localStorage.getItem("chainwork_projects");
      const savedIds = saved ? JSON.parse(saved) : [];

      // Combine with initial demo IDs 1-20
      const baseIds = Array.from({ length: 20 }, (_, i) => 20 - i); // 20 down to 1
      
      // Merge and deduplicate
      const allIds = [...new Set([...savedIds, ...baseIds])];
      
      setProjectIds(allIds);
    } catch (error) {
      console.error("Failed to load project IDs:", error);
      // Fallback to base IDs
      setProjectIds(Array.from({ length: 20 }, (_, i) => 20 - i));
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { projectIds, isLoading };
}
