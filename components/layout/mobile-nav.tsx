"use client";

import Image from "next/image";
import { Menu } from "lucide-react";

import { SidebarNav } from "@/components/layout/sidebar-nav";
import { UserMenu } from "@/components/layout/user-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: { name: string; email: string; role: string };
}

export function MobileNav({ open, onOpenChange, user }: MobileNavProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Buka menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="flex w-72 flex-col gap-0 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground [&_svg]:text-current"
      >
        <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
        <div className="flex h-16 items-center gap-2.5 px-4">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/95 shadow-sm">
            <Image src="/brand/logo11.png" alt="" width={40} height={27} className="h-5 w-auto" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-[15px] leading-tight">Safar Tour</p>
            <p className="truncate text-[10.5px] tracking-wide text-sidebar-foreground/45 uppercase">
              Salamah Farhah Tour
            </p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto py-3" onClick={() => onOpenChange(false)}>
          <SidebarNav />
        </div>
        <UserMenu name={user.name} email={user.email} role={user.role} />
      </SheetContent>
    </Sheet>
  );
}
