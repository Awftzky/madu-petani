import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getCompanyProfile } from "../services/companyApi";
import type { CompanyProfile } from "../types";

interface CompanyContextValue {
  company: CompanyProfile | null;
  companyStatus: "loading" | "success" | "error";
  loadCompany: () => Promise<void>;
  setCompany: (profile: CompanyProfile) => void;
}

const CompanyContext = createContext<CompanyContextValue | null>(null);

export function CompanyProvider({ children }: { children: ReactNode }) {
  const [company, setProfile] = useState<CompanyProfile | null>(null);
  const [companyStatus, setStatus] = useState<CompanyContextValue["companyStatus"]>("loading");
  const activeRequest = useRef<AbortController | null>(null);

  const setCompany = useCallback((profile: CompanyProfile) => {
    activeRequest.current?.abort();
    setProfile(profile);
    setStatus("success");
  }, []);

  const loadCompany = useCallback(async () => {
    activeRequest.current?.abort();
    const request = new AbortController();
    activeRequest.current = request;
    setStatus("loading");
    try {
      const profile = await getCompanyProfile(request.signal);
      if (!request.signal.aborted) setCompany(profile);
    } catch {
      if (!request.signal.aborted) setStatus("error");
    }
  }, [setCompany]);

  useEffect(() => {
    void loadCompany();
    return () => activeRequest.current?.abort();
  }, [loadCompany]);

  return (
    <CompanyContext.Provider value={{ company, companyStatus, loadCompany, setCompany }}>
      {children}
    </CompanyContext.Provider>
  );
}

export function useCompany() {
  const context = useContext(CompanyContext);
  if (!context) throw new Error("useCompany must be used inside CompanyProvider.");
  return context;
}
