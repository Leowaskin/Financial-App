// src/components/ui/sidebar.jsx

import React, { createContext, useContext, useState } from "react";
import { cn } from "@/lib/utils";
import { X, Menu } from "lucide-react";

// Create a context to manage sidebar state
const SidebarContext = createContext();

export const SidebarProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => setIsOpen(!isOpen);
  return (
    <SidebarContext.Provider value={{ isOpen, toggle }}>
      {children}
    </SidebarContext.Provider>
  );
};

// Main sidebar container
export const Sidebar = ({ className, children }) => {
  const { isOpen } = useContext(SidebarContext);
  return (
    <aside
      className={cn(
        "fixed md:relative md:translate-x-0 inset-y-0 left-0 z-50 w-64 bg-white transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full",
        className
      )}
    >
      <div className="flex flex-col h-full">{children}</div>
    </aside>
  );
};

// Header section of the sidebar
export const SidebarHeader = ({ className, children }) => (
  <div className={cn("p-4", className)}>{children}</div>
);

// Main content area of the sidebar
export const SidebarContent = ({ className, children }) => (
  <div className={cn("flex-1 overflow-y-auto", className)}>{children}</div>
);

// Footer section of the sidebar
export const SidebarFooter = ({ className, children }) => (
  <div className={cn("p-4 mt-auto", className)}>{children}</div>
);

// Trigger to open/close on mobile
export const SidebarTrigger = ({ className }) => {
  const { isOpen, toggle } = useContext(SidebarContext);
  return (
    <button onClick={toggle} className={cn("md:hidden p-2", className)}>
      {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
    </button>
  );
};

// Grouping components for organization
export const SidebarGroup = ({ className, children }) => (
  <div className={cn("mb-4", className)}>{children}</div>
);
export const SidebarGroupLabel = ({ className, children }) => (
  <h4 className={cn("px-4 py-2 text-xs font-semibold text-gray-500 uppercase", className)}>
    {children}
  </h4>
);
export const SidebarGroupContent = ({ className, children }) => (
  <div className={cn("", className)}>{children}</div>
);
export const SidebarMenu = ({ className, children }) => (
  <ul className={cn("space-y-1", className)}>{children}</ul>
);
export const SidebarMenuItem = ({ className, children }) => (
  <li className={cn("", className)}>{children}</li>
);
export const SidebarMenuButton = React.forwardRef(({ className, asChild = false, ...props }, ref) => {
  const Comp = asChild ? "div" : "button";
  return (
    <Comp
      className={cn("w-full text-left", className)}
      ref={ref}
      {...props}
    />
  );
});
SidebarMenuButton.displayName = "SidebarMenuButton";