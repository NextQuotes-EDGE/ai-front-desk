"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Users, Phone, CalendarCheck, Clock, Library, UsersRound, Settings } from "lucide-react";

const searchItems = [
  { group: "Customers", icon: Users, items: [{ label: "Adaeze Okonkwo", href: "/customers/cu1" }, { label: "John Doe", href: "/customers/cu2" }] },
  { group: "Calls", icon: Phone, items: [{ label: "Live Calls", href: "/live" }, { label: "Call History", href: "/calls" }] },
  { group: "Reservations", icon: CalendarCheck, items: [{ label: "View Reservations", href: "/reservations" }] },
  { group: "Appointments", icon: Clock, items: [{ label: "View Appointments", href: "/appointments" }] },
  { group: "Knowledge", icon: Library, items: [{ label: "Knowledge Base", href: "/knowledge" }] },
  { group: "Team", icon: UsersRound, items: [{ label: "Team Members", href: "/team" }] },
  { group: "Settings", icon: Settings, items: [{ label: "Settings", href: "/settings" }] },
];

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  const filtered = searchItems
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => i.label.toLowerCase().includes(query.toLowerCase())),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search customers, calls, reservations..." onValueChange={setQuery} />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        {filtered.map((g) => {
          const Icon = g.icon;
          return (
            <CommandGroup key={g.group} heading={g.group}>
              {g.items.map((item) => (
                <CommandItem
                  key={item.label}
                  onSelect={() => {
                    onOpenChange(false);
                    router.push(item.href);
                  }}
                >
                  <Icon className="mr-2 h-4 w-4" />
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          );
        })}
      </CommandList>
    </CommandDialog>
  );
}
