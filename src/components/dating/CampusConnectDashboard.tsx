/**
 * CampusConnectDashboard.tsx
 * Top-navbar layout with mega-menu popups for Discover, Likes & Matches, and Stories.
 * Safety and Support navigate directly. My Profile is a right-aligned CTA.
 */
import { useState, useCallback } from "react";
import { CampusConnectProfile } from "@/components/CampusConnectProfile";
import { CampusConnectDiscover } from "@/components/dating/CampusConnectDiscover";
import { CampusConnectLikes } from "@/components/dating/CampusConnectLikes";
import { CampusConnectSafety } from "@/components/dating/CampusConnectSafety";
import { CampusConnectSupport } from "@/components/dating/CampusConnectSupport";
import { CampusConnectStories } from "@/components/dating/CampusConnectStories";
import {
  MegaMenu,
  DISCOVER_FEATURES,
  LIKES_FEATURES,
  STORIES_FEATURES,
  type MegaMenuFeature,
} from "@/components/dating/MegaMenu";
import {
  Compass, Heart, PlayCircle, ShieldAlert, HelpCircle, User,
  ArrowLeft, Menu, X, ChevronDown, MapPin, Bell
} from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "discover" | "likes" | "stories";
type MegaMenuId = "discover" | "likes" | "stories" | null;

interface DashboardProps {
  onExit: () => void;
  onNavigate?: (view: "safety" | "support" | "profile") => void;
  initialTab?: string;
}

// ── Mega menu data ─────────────────────────────────────────────────────────────

// ── Mega menu data ─────────────────────────────────────────────────────────────

// ── Component ─────────────────────────────────────────────────────────────────

export function CampusConnectDashboard({ onExit, onNavigate, initialTab = "discover" }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>(initialTab as Tab);

  const renderContent = () => {
    switch (activeTab) {
      case "discover": return <CampusConnectDiscover />;
      case "likes":    return <CampusConnectLikes />;
      case "stories":  return <CampusConnectStories />;
      default:         return <CampusConnectDiscover />;
    }
  };

  const navItems = ["Discover", "Likes", "Matches", "Chat", "Calls", "Stories", "Safety", "Support"];

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-background overflow-hidden">
      {/* ── Top Navbar ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border/50 shrink-0">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Left: Branding */}
          <div className="flex items-center gap-3">
            <button
              onClick={onExit}
              className="flex items-center justify-center h-9 w-9 rounded-full hover:bg-muted transition-colors"
              aria-label="Back to Nexora"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <div className="font-display font-black tracking-tight text-lg text-primary flex items-center gap-2">
              <Compass className="w-5 h-5" />
              NEXORA <span className="font-light text-muted-foreground hidden sm:inline">CONNECT</span>
            </div>
          </div>

          {/* Center: Navigation (Desktop) */}
          <nav className="hidden xl:flex items-center gap-1 bg-muted/40 p-1 rounded-2xl border border-border/50">
            {navItems.map(item => (
              <button
                key={item}
                onClick={() => {
                  if (item.toLowerCase() === "discover" || item.toLowerCase() === "likes" || item.toLowerCase() === "stories") {
                    setActiveTab(item.toLowerCase() as Tab);
                  } else if (item.toLowerCase() === "safety" || item.toLowerCase() === "support") {
                    onNavigate?.(item.toLowerCase() as any);
                  }
                }}
                className={cn(
                  "px-5 py-2 rounded-xl text-sm font-bold transition-all",
                  activeTab === item.toLowerCase()
                    ? "bg-background text-primary shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {item}
              </button>
            ))}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
            <button className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-muted/50 hover:bg-muted border border-transparent hover:border-border/50 transition-all text-sm font-bold text-foreground">
              <MapPin className="w-4 h-4 text-primary" />
              <span>Campus Area</span>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground ml-1" />
            </button>
            <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors relative">
              <Bell className="w-5 h-5 text-foreground" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-background" />
            </button>
            <button 
              onClick={() => onNavigate?.("profile")}
              className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 cursor-pointer hover:bg-primary/20 transition-colors"
            >
              <User className="w-5 h-5 text-primary" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Page Content ──────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto w-full relative">
        {renderContent()}
      </main>
    </div>
  );
}
