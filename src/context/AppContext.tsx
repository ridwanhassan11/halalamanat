"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  ApprovalStatus,
  Biodata,
  InterestRequest,
  Language,
  PublicUser,
  UserRole,
} from "@/types/biodata";
import { SEED_BIODATAS } from "@/data/seedBiodatas";

export interface GuardianContactInfo {
  guardianName: string;
  guardianRelation: string;
  guardianPhone: string;
  guardianEmail: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  user: PublicUser | null;
  authLoading: boolean;
  login: (identifier: string, password: string) => Promise<PublicUser>;
  register: (payload: RegisterPayload) => Promise<PublicUser>;
  logout: () => Promise<void>;
  biodatas: Biodata[];
  approvedBiodatas: Biodata[];
  loading: boolean;
  refreshBiodatas: () => Promise<void>;
  moderateBiodata: (
    id: string,
    approvalStatus: ApprovalStatus,
    rejectionReason?: string
  ) => Promise<Biodata | null>;
  createBiodata: (
    data: Omit<Biodata, "id" | "biodataNumber" | "createdAt" | "updatedAt">
  ) => Promise<Biodata>;
  updateBiodata: (id: string, data: Partial<Biodata>) => Promise<Biodata | null>;
  deleteBiodata: (id: string) => Promise<void>;
  myBiodataIds: string[];
  shortlistIds: string[];
  toggleShortlist: (id: string) => void;
  isShortlisted: (id: string) => boolean;
  sentRequests: InterestRequest[];
  sendInterestRequest: (
    req: Omit<InterestRequest, "id" | "createdAt" | "senderUserId" | "status">
  ) => Promise<InterestRequest>;
  updateRequestStatus: (
    id: string,
    status: "accepted" | "declined" | "pending"
  ) => Promise<void>;
  revealedContactIds: string[];
  revealedContacts: Record<string, GuardianContactInfo>;
  revealGuardianContact: (biodataId: string) => Promise<GuardianContactInfo>;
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
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [biodatas, setBiodatas] = useState<Biodata[]>(SEED_BIODATAS);
  const [loading, setLoading] = useState<boolean>(true);
  const [myBiodataIds, setMyBiodataIds] = useState<string[]>([]);
  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [sentRequests, setSentRequests] = useState<InterestRequest[]>([]);
  const [revealedContactIds, setRevealedContactIds] = useState<string[]>([]);
  const [revealedContacts, setRevealedContacts] = useState<
    Record<string, GuardianContactInfo>
  >({});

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
    setAuthLoading(true);
    const localUserBiodatas = readLocalJson<Biodata[]>(LS_USER_BIODATAS, []);
    const localRequests = readLocalJson<InterestRequest[]>(LS_SENT_REQUESTS, []);
    try {
      const [meRes, bioRes, reqRes] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/biodatas", { cache: "no-store" }),
        fetch("/api/requests", { cache: "no-store" }),
      ]);

      let activeUser: PublicUser | null = null;
      if (meRes.ok) {
        const meJson = await meRes.json();
        activeUser = meJson.user || null;
        setUser(activeUser);
      }

      if (bioRes.ok) {
        const data = await bioRes.json();
        if (Array.isArray(data.biodatas)) {
          const serverMap = new Map<string, Biodata>();
          for (const item of data.biodatas as Biodata[]) {
            serverMap.set(item.id, item);
          }
          for (const localItem of localUserBiodatas) {
            if (!serverMap.has(localItem.id)) {
              serverMap.set(
                localItem.id,
                activeUser
                  ? localItem
                  : {
                      ...localItem,
                      guardianName: "",
                      guardianPhone: "",
                      guardianEmail: "",
                    }
              );
            }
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
          if (activeUser) {
            for (const lr of localRequests) {
              reqMap.set(lr.id, lr);
            }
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
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBiodatas();
  }, [refreshBiodatas]);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    writeLocalJson(LS_LANG, newLang);
  };

  const toggleLang = () => setLang(lang === "bn" ? "en" : "bn");

  const login = async (
    identifier: string,
    password: string
  ): Promise<PublicUser> => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Login failed");
    }
    setUser(json.user);
    await refreshBiodatas();
    return json.user as PublicUser;
  };

  const register = async (payload: RegisterPayload): Promise<PublicUser> => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Registration failed");
    }
    setUser(json.user);
    await refreshBiodatas();
    return json.user as PublicUser;
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    setUser(null);
    setRevealedContacts({});
    await refreshBiodatas();
  };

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
      writeLocalJson(LS_SHORTLIST, next);
      return next;
    });
  };

  const isShortlisted = (id: string) => shortlistIds.includes(id);

  const markContactRevealed = (biodataId: string) => {
    setRevealedContactIds((prev) => {
      if (prev.includes(biodataId)) return prev;
      const next = [biodataId, ...prev];
      writeLocalJson(LS_REVEALED, next);
      return next;
    });
  };

  const revealGuardianContact = async (
    biodataId: string
  ): Promise<GuardianContactInfo> => {
    if (!user) {
      throw new Error("AUTH_REQUIRED");
    }
    const res = await fetch(`/api/biodatas/${biodataId}/contact`, {
      cache: "no-store",
    });
    if (res.status === 401) {
      throw new Error("AUTH_REQUIRED");
    }
    if (res.status === 402) {
      throw new Error("NO_CREDITS");
    }
    let contact: GuardianContactInfo | null = null;
    if (res.ok) {
      const json = await res.json();
      contact = json.contact || null;
      if (typeof json.credits === "number") {
        setUser((prev) =>
          prev
            ? {
                ...prev,
                credits: json.credits,
                unlockedBiodataIds:
                  json.unlockedBiodataIds ?? prev.unlockedBiodataIds,
              }
            : prev
        );
      }
    } else {
      const localList = readLocalJson<Biodata[]>(LS_USER_BIODATAS, []);
      const localMatch = localList.find((b) => b.id === biodataId);
      if (localMatch) {
        contact = {
          guardianName: localMatch.guardianName,
          guardianRelation: localMatch.guardianRelation,
          guardianPhone: localMatch.guardianPhone,
          guardianEmail: localMatch.guardianEmail,
        };
      }
    }
    if (!contact) {
      throw new Error("Contact not available");
    }
    setRevealedContacts((prev) => ({ ...prev, [biodataId]: contact! }));
    markContactRevealed(biodataId);
    return contact;
  };

  const sendInterestRequest = async (
    req: Omit<InterestRequest, "id" | "createdAt" | "senderUserId" | "status">
  ): Promise<InterestRequest> => {
    if (!user) {
      throw new Error("AUTH_REQUIRED");
    }
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    if (res.status === 401) {
      throw new Error("AUTH_REQUIRED");
    }
    if (res.status === 402) {
      throw new Error("NO_CREDITS");
    }
    if (!res.ok) throw new Error("Failed to send request");
    const json = await res.json();
    const created: InterestRequest = json.request;
    if (typeof json.credits === "number") {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              credits: json.credits,
              unlockedBiodataIds:
                json.unlockedBiodataIds ?? prev.unlockedBiodataIds,
            }
          : prev
      );
    }
    setSentRequests((prev) => {
      const next = [created, ...prev];
      writeLocalJson(LS_SENT_REQUESTS, next);
      return next;
    });
    if (json.contact) {
      setRevealedContacts((prev) => ({
        ...prev,
        [req.biodataId]: json.contact,
      }));
    }
    markContactRevealed(req.biodataId);
    return created;
  };

  const updateRequestStatus = async (
    id: string,
    status: "accepted" | "declined" | "pending"
  ) => {
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).catch(() => null);
    setSentRequests((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, status } : r));
      writeLocalJson(LS_SENT_REQUESTS, next);
      return next;
    });
    if (res && res.ok) {
      const json = await res.json();
      if (json.request) {
        setSentRequests((prev) =>
          prev.map((r) => (r.id === id ? json.request : r))
        );
      }
    }
  };

  const moderateBiodata = async (
    id: string,
    approvalStatus: ApprovalStatus,
    rejectionReason?: string
  ): Promise<Biodata | null> => {
    const res = await fetch(`/api/admin/biodatas/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approvalStatus, rejectionReason }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const updatedItem: Biodata = json.biodata;
    setBiodatas((prev) => prev.map((b) => (b.id === id ? updatedItem : b)));
    const existingLocal = readLocalJson<Biodata[]>(LS_USER_BIODATAS, []);
    if (existingLocal.some((b) => b.id === id)) {
      writeLocalJson(
        LS_USER_BIODATAS,
        existingLocal.map((b) => (b.id === id ? updatedItem : b))
      );
    }
    return updatedItem;
  };

  const approvedBiodatas = biodatas.filter(
    (b) => b.approvalStatus === "approved"
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        user,
        authLoading,
        login,
        register,
        logout,
        biodatas,
        approvedBiodatas,
        loading,
        refreshBiodatas,
        moderateBiodata,
        createBiodata,
        updateBiodata,
        deleteBiodata,
        myBiodataIds,
        shortlistIds,
        toggleShortlist,
        isShortlisted,
        sentRequests,
        sendInterestRequest,
        updateRequestStatus,
        revealedContactIds,
        revealedContacts,
        revealGuardianContact,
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
