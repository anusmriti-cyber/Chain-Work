"use client";

import { useState, useCallback } from "react";
import { uploadToPinata, uploadJSONToPinata, getIPFSUrl } from "@/lib/pinata";

export function useIPFS() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(async (file: File): Promise<string> => {
    setIsUploading(true);
    setProgress(0);
    setError(null);

    try {
      // Simulate progress stages
      setProgress(30);
      const cid = await uploadToPinata(file);
      setProgress(100);
      return cid;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setError(message);
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, []);

  const uploadJSON = useCallback(async (data: Record<string, unknown>): Promise<string> => {
    setIsUploading(true);
    setProgress(0);
    setError(null);

    try {
      setProgress(30);
      const cid = await uploadJSONToPinata(data);
      setProgress(100);
      return cid;
    } catch (err) {
      const message = err instanceof Error ? err.message : "JSON upload failed";
      setError(message);
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, []);

  return { upload, uploadJSON, isUploading, progress, error, getIPFSUrl };
}
