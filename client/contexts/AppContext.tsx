"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface AppContextType {
  selectedFile: string;
  setSelectedFile: (file: string) => void;
  userPrompt: string;
  setUserPrompt: (prompt: string) => void;
  loading: boolean;
  error: string | null;
  generateCode: (params: any) => Promise<void>;
  generateDataInsights: (params: any) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {  
  // Original app state (keeping for compatibility)
  const [selectedFile, setSelectedFile] = useState("");
  const [userPrompt, setUserPrompt] = useState("You are an AI assistant specialized in data analysis and visualization. You can write, run, and debug Python code to help users with their queries. Always provide clear explanations of your process and results.");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock functions for compatibility
  const generateCode = async (params: any) => {
    setLoading(true);
    setError(null);
    
    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log("Generating code with params:", params);
      setLoading(false);
    } catch (err) {
      setError("Failed to generate code");
      setLoading(false);
      throw err;
    }
  };

  const generateDataInsights = async (params: any) => {
    setLoading(true);
    setError(null);
    
    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log("Generating insights with params:", params);
      setLoading(false);
    } catch (err) {
      setError("Failed to generate insights");
      setLoading(false);
      throw err;
    }
  };

  return (
    <AppContext.Provider
      value={{        
        selectedFile,
        setSelectedFile,
        userPrompt,
        setUserPrompt,
        loading,
        error,
        generateCode,
        generateDataInsights,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
