import { useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import {
  Box,
  Drawer,
  List,
  Divider,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";

import { SidebarHeader } from "./sidebar-header-component";
import { SidebarMenuItem } from "./sidebar-menu-item";
import { Header } from "./header-component";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/context/use-auth";

const drawerWidth = 240;

const PageLayout = () => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { t } = useTranslation();
  const { logout } = useAuth();

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const { pathname } = useLocation();

  const currentPage = useMemo(() => {
    const pageConfig: Record<string, { title: string; subtitle: string }> = {
      "/": { title: t("Dashboard"), subtitle: "" },
      "/profile": { title: t("Profile"), subtitle: t("yourAccountAndPreferences") },
    };
    const exact = pageConfig[pathname];
    if (exact) return exact;
    return { title: t("appTitle"), subtitle: "" };
  }, [pathname, t]);

  const menuItems = [
    { label: "Dashboard", path: "/", icon: <DashboardIcon /> },
    { label: "Profile", path: "/profile", icon: <PersonIcon /> },
  ];

  const sidebarContent = (
    <Box display="flex" flexDirection="column" height="100%">
      <SidebarHeader isSidebarOpen={sidebarOpen} toggleSidebar={toggleSidebar} showClose={!isDesktop} />

      <List sx={{ flex: 1, px: 1 }}>
        {menuItems.map((item) => (
          <SidebarMenuItem
            key={item.path}
            icon={item.icon}
            path={item.path}
            onClick={isDesktop ? undefined : toggleSidebar}

          >
            {t(item.label)}
          </SidebarMenuItem>
        ))}
      </List>

      <Divider />
      <List sx={{ px: 1 }}>
        <ListItemButton onClick={() => { logout(); if (!isDesktop) toggleSidebar(); }}>
          <ListItemIcon><LogoutIcon /></ListItemIcon>
          <ListItemText primary={t("logout")} />
        </ListItemButton>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", height: "100vh", bgcolor: "background.default" }}>
      {/* Mobile drawer (temporary overlay) */}
      <Drawer
        variant="temporary"
        open={!isDesktop && sidebarOpen}
        onClose={toggleSidebar}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
        }}
      >
        {sidebarContent}
      </Drawer>

      {/* Desktop drawer (persistent) */}
      <Drawer
        variant="persistent"
        open={isDesktop && sidebarOpen}
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
        }}
      >
        {sidebarContent}
      </Drawer>

      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          ml: { md: isDesktop && sidebarOpen ? `${drawerWidth}px` : 0 },
        }}
      >

        <Box
          sx={{

            m: 1,

          }}
        >
          <Header isSidebarOpen={sidebarOpen} toggleSidebar={toggleSidebar} title={currentPage.title} subtitle={currentPage.subtitle} />
        </Box>


        <Box
          component="main"
          sx={{
            flexGrow: 1,
            m: 2,
            bgcolor: "background.paper",
            boxShadow: 1,
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default PageLayout;
