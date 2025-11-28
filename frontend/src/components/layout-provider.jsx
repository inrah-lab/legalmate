"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  MessageSquare,
  Database,
  Settings as SettingsIcon,
} from "lucide-react";
import { Logo } from "@/components/icons";

function SidebarNavigation() {
  const pathname = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();

  const menuItems = [
    {
      href: "/",
      label: "Chat",
      icon: MessageSquare,
    },
    {
      href: "/data",
      label: "Data",
      icon: Database,
    },
    {
      href: "/settings",
      label: "Settings",
      icon: SettingsIcon,
    },
  ];

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <SidebarMenu>
      {menuItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <Link href={item.href} passHref onClick={handleLinkClick}>
            <SidebarMenuButton
              isActive={pathname === item.href}
              tooltip={{ children: item.label }}
            >
              <item.icon />
              <span>{item.label}</span>
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

export function LayoutProvider({ children }) {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarNavigation />
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <header className="flex items-center gap-4 border-b p-2 md:hidden">
          <SidebarTrigger />
          <Logo />
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

// "use client";

// import * as React from "react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import {
//   Sidebar,
//   SidebarHeader,
//   SidebarContent,
//   SidebarMenu,
//   SidebarMenuItem,
//   SidebarMenuButton,
//   SidebarProvider,
//   SidebarInset,
//   SidebarTrigger,
// } from "@/components/ui/sidebar";
// import { MessageSquare, Database, Settings as SettingsIcon } from "lucide-react";
// import { Logo } from "@/components/icons";

// export function LayoutProvider({ children }) {
//   const pathname = usePathname();

//   const menuItems = [
//     {
//       href: "/",
//       label: "Chat",
//       icon: MessageSquare,
//     },
//     {
//       href: "/data",
//       label: "Data",
//       icon: Database,
//     },
//     {
//       href: "/settings",
//       label: "Settings",
//       icon: SettingsIcon,
//     },
//   ];

//   return (
//     <SidebarProvider>
//       <Sidebar>
//         <SidebarHeader>
//           <Logo />
//         </SidebarHeader>
//         <SidebarContent>
//           <SidebarMenu>
//             {menuItems.map((item) => (
//               <SidebarMenuItem key={item.href}>
//                 <Link href={item.href}
//                 //  legacyBehavior
//                  passHref>
//                   <SidebarMenuButton
//                     isActive={pathname === item.href}
//                     tooltip={{ children: item.label }}
//                   >
//                     <item.icon />
//                     <span>{item.label}</span>
//                   </SidebarMenuButton>
//                 </Link>
//               </SidebarMenuItem>
//             ))}
//           </SidebarMenu>
//         </SidebarContent>
//       </Sidebar>
//       <SidebarInset className="flex flex-col">
//         <header className="flex items-center gap-4 border-b p-2 md:hidden">
//           <SidebarTrigger />
//           <Logo />
//         </header>
//         <main className="flex-1 p-4 md:p-6">{children}</main>
//       </SidebarInset>
//     </SidebarProvider>
//   );
// }
