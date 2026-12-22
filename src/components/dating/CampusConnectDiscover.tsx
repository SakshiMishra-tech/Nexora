import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { fetchDiscoverProfiles, recordSwipe } from "@/services/dating.service";
import type { DatingProfile, DatingMatch } from "@/types/dating";
import {
  ArrowLeft, Search, MapPin, Bell, User, Heart, X, CheckCircle, 
  MessageCircle, AlertTriangle, ChevronDown, SlidersHorizontal, 
  Loader2, Navigation, GraduationCap, Clock, Info, Shield, Compass, Phone
} from "lucide-react";
import { toast } from "sonner";

// --- Main Discover Component ---

export function CampusConnectDiscover() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<DatingProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  // Modals
  const [selectedProfile, setSelectedProfile] = useState<DatingProfile | null>(null);
  const [newMatch, setNewMatch] = useState<{ profile: DatingProfile, match: DatingMatch } | null>(null);

  const filterCategories = ["All", "Music", "Sports", "Coding", "Travel", "Art", "Books", "Gaming"];

  useEffect(() => {
    if (!user) return;
    const loadProfiles = async () => {
      try {
        setLoading(true);
        const data = await fetchDiscoverProfiles(user.id, 50);
        setProfiles(data);
      } catch (error) {
        console.error("Error fetching profiles:", error);
        toast.error("Failed to load profiles");
      } finally {
        setLoading(false);
      }
    };
    loadProfiles();
  }, [user]);

  const handleSwipe = async (targetId: string, action: 'like' | 'pass') => {
    if (!user) return;
    
    // Optimistic UI update
    const targetProfile = profiles.find(p => p.id === targetId);
    setProfiles(prev => prev.filter(p => p.id !== targetId));
    
    try {
      const { match } = await recordSwipe(user.id, targetId, action);
      if (match && targetProfile) {
        setNewMatch({ profile: targetProfile, match });
      } else {
        if (action === 'like') toast.success(`Liked ${targetProfile?.name}`);
      }
    } catch (error) {
      console.error("Failed to record swipe:", error);
      toast.error("Network error, swipe not saved.");
      // Rollback optimistic update
      if (targetProfile) setProfiles(prev => [targetProfile, ...prev]);
    }
  };

  // Client-side filtering based on supported data
  const filteredProfiles = profiles.filter(p => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!p.name?.toLowerCase().includes(q) && !p.college?.toLowerCase().includes(q) && !p.campus?.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (selectedCategory !== "All") {
      if (!p.interests?.includes(selectedCategory)) return false;
    }
    return true;
  });

  const isRecentlyActive = (updatedAt: string) => {
    // Basic realistic logic for online indicator
    const diff = new Date().getTime() - new Date(updatedAt).getTime();
    return diff < 1000 * 60 * 60 * 24; // active within 24h for demo
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div className="flex-1 flex max-w-[1600px] mx-auto w-full">
        {/* Main Content Area */}
        <main className="flex-1 px-4 lg:px-8 py-4 lg:py-6 min-w-0">
          
          {/* Header & Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
            <div>
              <h1 className="font-display font-black text-2xl lg:text-3xl text-foreground tracking-tight mb-1">Discover People</h1>
              <p className="text-muted-foreground text-sm lg:text-base">Meet people you may genuinely connect with.</p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="text" 
                  placeholder="Search name, college..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-card border border-border rounded-xl py-2 pl-9 pr-3 text-sm text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
              </div>
              <div className="relative w-full sm:w-40 group">
                <MapPin className="w-4 h-4 text-primary absolute left-3 top-1/2 -translate-y-1/2" />
                <select className="w-full bg-muted/30 hover:bg-muted border border-border rounded-xl py-2 pl-9 pr-8 text-sm font-semibold text-foreground appearance-none cursor-pointer transition-all focus:outline-none focus:ring-1 focus:ring-primary">
                  <option value="current">Current Area</option>
                  <option value="campus">Campus Area</option>
                  <option value="select">Select Area...</option>
                </select>
                <ChevronDown className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 mb-6 scrollbar-hide">
            <button className="shrink-0 flex items-center gap-1.5 px-4 py-1.5 bg-card hover:bg-muted border border-border shadow-sm rounded-full text-xs font-bold text-foreground transition-all">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
            </button>
            <div className="w-px h-5 bg-border mx-1 shrink-0" />
            
            {filterCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                  selectedCategory === cat 
                    ? "bg-foreground text-background border-foreground" 
                    : "bg-card text-muted-foreground hover:text-foreground border-border hover:border-border/80"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Profile Grid */}
          {loading ? (
            <div className="flex-1 flex items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          ) : filteredProfiles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center max-w-sm mx-auto w-full bg-card border border-border rounded-2xl shadow-sm px-6">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Compass className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">You're all caught up</h3>
              <p className="text-sm text-muted-foreground mb-5">
                New people will appear here as they join your discovery area.
              </p>
              <button className="px-5 py-2 bg-muted hover:bg-muted/80 text-foreground text-sm font-bold rounded-xl transition-colors">
                Adjust area
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredProfiles.map(profile => {
                const isOnline = isRecentlyActive(profile.updated_at);
                
                return (
                  <div key={profile.id} className="relative aspect-[3/4] rounded-3xl overflow-hidden group shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 bg-card/50 cursor-pointer">
                    {/* Background Image */}
                    {profile.primary_photo ? (
                      <img src={profile.primary_photo} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={profile.name} onClick={() => setSelectedProfile(profile)} />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center" onClick={() => setSelectedProfile(profile)}>
                        <User className="w-16 h-16 text-muted-foreground/30" />
                      </div>
                    )}
                    
                    {/* Gradient Overlay for legibility */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none" />
                    
                    {/* Top Status */}
                    {isOnline && (
                      <div className="absolute top-4 left-4 bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10 shadow-sm">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
                        <span className="text-white text-[10px] font-bold uppercase tracking-wider">Recently Active</span>
                      </div>
                    )}
                    
                    {/* Bottom Content */}
                    <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col justify-end pointer-events-none">
                      <div className="pointer-events-auto" onClick={() => setSelectedProfile(profile)}>
                        <div className="flex items-center gap-2 mb-1.5">
                          <h3 className="text-white font-black text-3xl tracking-tight drop-shadow-md">{profile.name}<span className="font-normal text-white/80">, {profile.age}</span></h3>
                        </div>
                        
                        {(profile.college || profile.campus || (profile.course && !profile.hide_course)) && (
                          <div className="flex flex-col gap-1 mb-4">
                            {(profile.course && !profile.hide_course) && (
                              <p className="text-white/90 text-sm font-medium flex items-center gap-2 drop-shadow-md">
                                <GraduationCap className="w-4 h-4 opacity-70" />
                                <span className="truncate">{profile.course}</span>
                              </p>
                            )}
                            {(profile.college || profile.campus) && (
                              <p className="text-white/80 text-sm flex items-center gap-2 drop-shadow-md">
                                <MapPin className="w-4 h-4 opacity-70" />
                                <span className="truncate">{profile.campus || profile.college}</span>
                              </p>
                            )}
                          </div>
                        )}
                        
                        {profile.bio && (
                          <p className="text-white/80 text-sm line-clamp-2 mb-4 drop-shadow-md leading-relaxed font-medium">
                            {profile.bio}
                          </p>
                        )}

                        {profile.interests && profile.interests.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {profile.interests.slice(0, 3).map(i => (
                              <span key={i} className="px-2 py-0.5 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 rounded-full text-white text-[10px] font-bold tracking-wide transition-colors">
                                {i}
                              </span>
                            ))}
                            {profile.interests.length > 3 && (
                              <span className="px-2 py-0.5 bg-black/20 backdrop-blur-md border border-white/10 rounded-full text-white/70 text-[10px] font-bold tracking-wide">
                                +{profile.interests.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 mt-2 pointer-events-auto">
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleSwipe(profile.id, 'pass'); }} 
                          className="w-12 h-12 shrink-0 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center transition-all text-white border border-white/10 hover:scale-105 active:scale-95 group/btn"
                          aria-label="Pass"
                        >
                          <X className="w-5 h-5 group-hover/btn:text-red-400 transition-colors" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleSwipe(profile.id, 'like'); }} 
                          className="flex-1 h-12 bg-primary hover:bg-primary/90 rounded-full flex items-center justify-center transition-all hover:scale-[1.02] active:scale-[0.98] text-white shadow-lg shadow-primary/20 border border-primary/50 group/btn"
                        >
                          <Heart className="w-5 h-5 fill-current group-hover/btn:scale-110 transition-transform duration-300" />
                        </button>
                        <button 
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            toast.success(`Saved ${profile.name}`);
                          }} 
                          className="w-12 h-12 shrink-0 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center transition-all text-white border border-white/10 hover:scale-105 active:scale-95 group/btn"
                          aria-label="Save"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="group-hover/btn:text-yellow-400 transition-colors" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* --- Profile Details Modal --- */}
      {selectedProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-background/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-4xl bg-card border border-border shadow-2xl rounded-[2.5rem] flex flex-col md:flex-row overflow-hidden max-h-[90vh]">
            
            {/* Left: Big Photo */}
            <div className="w-full md:w-1/2 relative bg-muted h-[40vh] md:h-auto min-h-[400px]">
              {selectedProfile.primary_photo ? (
                <img src={selectedProfile.primary_photo} className="w-full h-full object-cover" alt="Profile" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-20 h-20 text-muted-foreground/30" />
                </div>
              )}
              <button 
                onClick={() => setSelectedProfile(null)}
                className="absolute top-4 left-4 w-10 h-10 bg-black/40 hover:bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center text-white md:hidden transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Right: Info */}
            <div className="w-full md:w-1/2 flex flex-col h-[50vh] md:h-auto max-h-full">
              <div className="flex-1 overflow-y-auto p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-4xl font-black text-foreground mb-1">{selectedProfile.name}, {selectedProfile.age}</h2>
                    <p className="text-lg text-muted-foreground font-medium flex items-center gap-2">
                      <MapPin className="w-4 h-4" /> 
                      {selectedProfile.campus || selectedProfile.college}
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedProfile(null)}
                    className="hidden md:flex w-10 h-10 bg-muted hover:bg-muted/80 rounded-full items-center justify-center text-foreground transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {selectedProfile.bio && (
                  <div className="mb-8">
                    <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">About Me</h4>
                    <p className="text-foreground leading-relaxed font-medium">{selectedProfile.bio}</p>
                  </div>
                )}

                <div className="mb-8">
                  <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">Interests</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedProfile.interests?.map(i => (
                      <span key={i} className="px-3 py-1.5 bg-muted rounded-xl text-sm font-bold text-foreground border border-border/50">
                        {i}
                      </span>
                    ))}
                  </div>
                </div>

                {(selectedProfile.department || selectedProfile.year || selectedProfile.languages) && (
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">Details</h4>
                    <div className="grid grid-cols-2 gap-4">
                      {selectedProfile.department && (
                        <div className="bg-muted/50 p-3 rounded-2xl">
                          <span className="block text-xs text-muted-foreground font-bold mb-1">Department</span>
                          <span className="font-medium text-sm">{selectedProfile.department}</span>
                        </div>
                      )}
                      {selectedProfile.year && (
                        <div className="bg-muted/50 p-3 rounded-2xl">
                          <span className="block text-xs text-muted-foreground font-bold mb-1">Year</span>
                          <span className="font-medium text-sm">{selectedProfile.year}</span>
                        </div>
                      )}
                      {selectedProfile.languages && (
                        <div className="bg-muted/50 p-3 rounded-2xl col-span-2">
                          <span className="block text-xs text-muted-foreground font-bold mb-1">Languages</span>
                          <span className="font-medium text-sm">{selectedProfile.languages}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {/* Safe Actions */}
                <div className="mt-10 flex items-center justify-center gap-6 border-t border-border/50 pt-8">
                  <button className="flex flex-col items-center gap-2 text-muted-foreground hover:text-red-500 transition-colors">
                    <AlertTriangle className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">Report</span>
                  </button>
                  <button className="flex flex-col items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                    <Shield className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">Block</span>
                  </button>
                </div>
              </div>

              {/* Action Bar */}
              <div className="p-6 bg-card border-t border-border shrink-0 flex gap-4">
                <button 
                  onClick={() => { handleSwipe(selectedProfile.id, 'pass'); setSelectedProfile(null); }}
                  className="flex-1 py-4 bg-muted hover:bg-muted/80 rounded-2xl flex items-center justify-center transition-colors text-foreground font-bold text-lg"
                >
                  Pass
                </button>
                <button 
                  onClick={() => { handleSwipe(selectedProfile.id, 'like'); setSelectedProfile(null); }}
                  className="flex-[2] py-4 bg-primary hover:bg-primary/90 rounded-2xl flex items-center justify-center transition-all hover:scale-[1.02] active:scale-[0.98] text-white shadow-lg shadow-primary/30 font-bold text-lg gap-2"
                >
                  <Heart className="w-6 h-6 fill-current" />
                  Like
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- Match Modal --- */}
      {newMatch && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-background/95 backdrop-blur-md">
          <div className="w-full max-w-md bg-card border border-border shadow-2xl rounded-[3rem] p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
            
            <h2 className="font-display font-black text-5xl text-primary mb-2 relative z-10">It's a Match!</h2>
            <p className="text-muted-foreground text-lg mb-8 relative z-10">You and {newMatch.profile.name} liked each other.</p>
            
            <div className="flex justify-center mb-10 relative z-10">
              <div className="relative w-48 h-32 flex items-center justify-center">
                <div className="absolute left-0 w-28 h-28 rounded-full border-4 border-background overflow-hidden shadow-2xl z-20">
                   <div className="w-full h-full bg-muted flex items-center justify-center">
                     <User className="w-10 h-10 text-muted-foreground" />
                   </div>
                </div>
                <div className="absolute right-0 w-28 h-28 rounded-full border-4 border-background overflow-hidden shadow-2xl z-10 scale-95">
                  {newMatch.profile.primary_photo ? (
                    <img src={newMatch.profile.primary_photo} className="w-full h-full object-cover" alt="Match" />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <User className="w-10 h-10 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="absolute z-30 bg-primary w-12 h-12 rounded-full border-4 border-background flex items-center justify-center shadow-lg">
                  <Heart className="w-5 h-5 text-white fill-white" />
                </div>
              </div>
            </div>
            
            <div className="space-y-3 relative z-10">
              <button 
                onClick={() => { setNewMatch(null); /* navigate to chat */ }}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-primary/30 flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                Send a Message
              </button>
              <button 
                onClick={() => setNewMatch(null)}
                className="w-full py-4 bg-muted hover:bg-muted/80 text-foreground rounded-2xl font-bold text-lg transition-colors"
              >
                Keep Exploring
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
