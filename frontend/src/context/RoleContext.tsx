import React, { createContext, useContext, useState, useEffect } from "react";
import { RoleConfig } from "../types";
import { api } from "../services/api";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface RoleContextType {
  currentRole: "sales_rep" | "sales_manager" | "admin";
  currentRepId: string;
  currentUserName: string;
  currentDivision: string;
  availableRoles: RoleConfig[];
  setRole: (roleId: "sales_rep" | "sales_manager" | "admin") => void;
  setCurrentRepId: (repId: string) => void;
  toasts: Toast[];
  showToast: (message: string, type?: "success" | "error" | "info") => void;
  removeToast: (id: string) => void;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const RoleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<"sales_rep" | "sales_manager" | "admin">("sales_manager");
  const [currentRepId, setCurrentRepId] = useState<string>("rep_ec_01");
  const [currentUserName, setCurrentUserName] = useState<string>("Rajesh Singhania (Head of Enterprise Sales)");
  const [currentDivision, setCurrentDivision] = useState<string>("Enterprise Sales");
  const [availableRoles, setAvailableRoles] = useState<RoleConfig[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    api.getDemoRoles().then((data) => {
      setAvailableRoles(data.roles);
    }).catch(console.error);
  }, []);

  const setRole = (roleId: "sales_rep" | "sales_manager" | "admin") => {
    setCurrentRole(roleId);
    const roleObj = availableRoles.find((r) => r.role_id === roleId);
    if (roleObj) {
      setCurrentUserName(roleObj.default_user_name);
      setCurrentDivision(roleObj.division);
      if (roleId === "sales_rep" && roleObj.default_user_id) {
        setCurrentRepId(roleObj.default_user_id);
      }
    } else {
      if (roleId === "sales_rep") {
        setCurrentUserName("Vikram Malhotra");
        setCurrentDivision("Enterprise Computing");
        setCurrentRepId("rep_ec_01");
      } else if (roleId === "sales_manager") {
        setCurrentUserName("Rajesh Singhania (Head of Enterprise Sales)");
        setCurrentDivision("All Divisions");
      } else {
        setCurrentUserName("Anita Roy (Chief Technology & Data Officer)");
        setCurrentDivision("IT & Analytics");
      }
    }
    showToast(`Switched persona to ${roleId === "sales_rep" ? "Sales Representative" : roleId === "sales_manager" ? "Sales Manager" : "Administrator"}`, "info");
  };

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <RoleContext.Provider
      value={{
        currentRole,
        currentRepId,
        currentUserName,
        currentDivision,
        availableRoles,
        setRole,
        setCurrentRepId,
        toasts,
        showToast,
        removeToast
      }}
    >
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = () => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
};
