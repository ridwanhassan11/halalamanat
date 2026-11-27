"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { Biodata, InterestRequest, Language } from "@/types/biodata";
import { SEED_BIODATAS } from "@/data/seedBiodatas";

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  biodatas: Biodata[];
  loading: boolean;
  refreshBiodatas: () => Promise<void>;
  createBiodata: (data: Omit<Biodata, "id" | "biodataNumber" | "createdAt" | "updatedAt">) => Promise<Biodata>;
  updateBiodata: (id: string, data: Partial<Biodata>) => Promise<Biodata | null>;
  deleteBiodata: (id: string) => Promise<void>;
  myBiodataIds: string[];
  shortlistIds: string[];
  toggleShortlist: (id: string) => void;
  isShortlisted: (id: string) => boolean;
  sentRequests: InterestRequest[];
  sendInterestRequest: (req: Omit<InterestRequest, "id" | "createdAt">) => Promise<InterestRequest>;
  revealedContactIds: string[];
  markContactRevealed: (biodataId: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const LS_LANG = "nikahpath_lang";
const LS_MY_IDS = "nikahpath_my_biodatas";
const LS_USER_BIODATAS = "nikahpath_user_biodatas";
const LS_SHORTLIST = "nikahpath_shortlist";
const LS_REVEALED = "nikahpath_revealed_contacts";
const LS_SENT_REQUESTS = "nikahpath_sent_requests";

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("bn");
  const [biodatas, setBiodatas] = useState<Biodata[]>(SEED_BIODATAS);
  const [loading, setLoading] = useState<boolean>(true);
  const [myBiodataIds, setMyBiodataIds] = useState<string[]>([]);
  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [sentRequests, setSentRequests] = useState<InterestRequest[]>([]);
  const [revealedContactIds, setRevealedContactIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LS_LANG) as Language | null;
      if (savedLang === "bn" || savedLang === "en") setLangState(savedLang);

      setMyBiodataIds(readLocalJson<string[]>(LS_MY_IDS, []));
      setShortlistIds(readLocalJson<string[]>(LS_SHORTLIST, []));
      setRevealedContactIds(readLocalJson<string[]>(LS_REVEALED, []));
      setSentRequests(readLocalJson<InterestRequest[]>(LS_SENT_REQUESTS, []));
    } catch {
      // ignore localStorage errors
    }
  }, []);

  const refreshBiodatas = useCallback(async () => {
    setLoading(true);
    const localUserBiodatas = readLocalJson<Biodata[]>(LS_USER_BIODATAS, []);
    const localRequests = readLocalJson<InterestRequest[]>(LS_SENT_REQUESTS, []);
    try {
      const [bioRes, reqRes] = await Promise.all([
        fetch("/api/biodatas", { cache: "no-store" }),
        fetch("/api/requests", { cache: "no-store" }),
      ]);
      if (bioRes.ok) {
        const data = await bioRes.json();
        if (Array.isArray(data.biodatas)) {
          const serverMap = new Map<string, Biodata>();
          for (const item of data.biodatas as Biodata[]) {
            serverMap.set(item.id, item);
          }
          for (const localItem of localUserBiodatas) {
            serverMap.set(localItem.id, localItem);
          }
          setBiodatas(Array.from(serverMap.values()));
        }
      }
      if (reqRes.ok) {
        const reqData = await reqRes.json();
        if (Array.isArray(reqData.requests)) {
          const reqMap = new Map<string, InterestRequest>();
          for (const r of reqData.requests as InterestRequest[]) {
            reqMap.set(r.id, r);
          }
          for (const lr of localRequests) {
            reqMap.set(lr.id, lr);
          }
          setSentRequests(Array.from(reqMap.values()));
        }
      }
    } catch {
      if (localUserBiodatas.length > 0) {
        setBiodatas([...localUserBiodatas, ...SEED_BIODATAS]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBiodatas();
  }, [refreshBiodatas]);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    try {
      localStorage.setItem(LS_LANG, newLang);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => setLang(lang === "bn" ? "en" : "bn");

  const createBiodata = async (
    data: Omit<Biodata, "id" | "biodataNumber" | "createdAt" | "updatedAt">
  ): Promise<Biodata> => {
    const res = await fetch("/api/biodatas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create biodata");
    const json = await res.json();
    const created: Biodata = json.biodata;
    setBiodatas((prev) => [created, ...prev]);
    const existingLocal = readLocalJson<Biodata[]>(LS_USER_BIODATAS, []);
    writeLocalJson(LS_USER_BIODATAS, [
      created,
      ...existingLocal.filter((b) => b.id !== created.id),
    ]);
    setMyBiodataIds((prev) => {
      const updated = [created.id, ...prev.filter((i) => i !== created.id)];
      writeLocalJson(LS_MY_IDS, updated);
      return updated;
    });
    return created;
  };

  const updateBiodata = async (
    id: string,
    data: Partial<Biodata>
  ): Promise<Biodata | null> => {
    const res = await fetch(`/api/biodatas/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    let updatedItem: Biodata | null = null;
    if (res.ok) {
      const json = await res.json();
      updatedItem = json.biodata;
    } else {
      const current = biodatas.find((b) => b.id === id);
      if (current) {
        updatedItem = {
          ...current,
          ...data,
          updatedAt: new Date().toISOString(),
        };
      }
    }
    if (!updatedItem) return null;
    setBiodatas((prev) => prev.map((b) => (b.id === id ? updatedItem! : b)));
    const existingLocal = readLocalJson<Biodata[]>(LS_USER_BIODATAS, []);
    writeLocalJson(LS_USER_BIODATAS, [
      updatedItem,
      ...existingLocal.filter((b) => b.id !== id),
    ]);
    return updatedItem;
  };

  const deleteBiodata = async (id: string) => {
    await fetch(`/api/biodatas/${id}`, { method: "DELETE" }).catch(() => null);
    setBiodatas((prev) => prev.filter((b) => b.id !== id));
    const existingLocal = readLocalJson<Biodata[]>(LS_USER_BIODATAS, []);
    writeLocalJson(
      LS_USER_BIODATAS,
      existingLocal.filter((b) => b.id !== id)
    );
    setMyBiodataIds((prev) => {
      const next = prev.filter((i) => i !== id);
      writeLocalJson(LS_MY_IDS, next);
      return next;
    });
  };

  const toggleShortlist = (id: string) => {
    setShortlistIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [id, ...prev];
      try {
        localStorage.setItem(LS_SHORTLIST, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const isShortlisted = (id: string) => shortlistIds.includes(id);

  const markContactRevealed = (biodataId: string) => {
    setRevealedContactIds((prev) => {
      if (prev.includes(biodataId)) return prev;
      const next = [biodataId, ...prev];
      try {
        localStorage.setItem(LS_REVEALED, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const sendInterestRequest = async (
    req: Omit<InterestRequest, "id" | "createdAt">
  ): Promise<InterestRequest> => {
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error("Failed to send request");
    const json = await res.json();
    const created: InterestRequest = json.request;
    setSentRequests((prev) => {
      const next = [created, ...prev];
      writeLocalJson(LS_SENT_REQUESTS, next);
      return next;
    });
    markContactRevealed(req.biodataId);
    return created;
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        biodatas,
        loading,
        refreshBiodatas,
        createBiodata,
        updateBiodata,
        deleteBiodata,
        myBiodataIds,
        shortlistIds,
        toggleShortlist,
        isShortlisted,
        sentRequests,
        sendInterestRequest,
        revealedContactIds,
        markContactRevealed,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
