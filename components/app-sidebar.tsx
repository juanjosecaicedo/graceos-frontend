"use client"
import {
  Box,
  Divider,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  Icon,
  Text,
  useColorModeValue,
} from "@chakra-ui/react"
import {
  FiHome,
  FiTrendingUp,
  FiCompass,
  FiStar,
  FiSettings,
  FiUsers,
  FiShield,
  FiBuilding,
  FiUserCog,
} from "react-icons/fi"
import { HamburgerIcon } from "@chakra-ui/icons"

interface NavItemProps {
  icon: any
  title: string
  url: string
  active?: boolean
  items?: NavItemProps[]
}

const NavItem = ({ icon, title, url, active, items }: NavItemProps) => {
  const bg = useColorModeValue("gray.100", "gray.700")
  const color = useColorModeValue("gray.700", "gray.200")

  return (
    <Flex
      align="center"
      p="4"
      mx="4"
      borderRadius="lg"
      role="group"
      cursor="pointer"
      bg={active ? bg : undefined}
      color={active ? color : undefined}
      _hover={{
        bg: bg,
        color: color,
      }}
      as="a"
      href={url}
    >
      <Icon mr="4" fontSize="16" as={icon} />
      <Text>{title}</Text>
    </Flex>
  )
}

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const AppSidebar = ({ isOpen, onClose }: SidebarProps) => {
  const bg = useColorModeValue("white", "gray.800")
  const borderColor = useColorModeValue("gray.200", "gray.600")
  const Settings = FiSettings
  const Users = FiUsers
  const Shield = FiShield
  const Building = FiBuilding
  const UserCog = FiUserCog

  const navMain = [
    {
      title: "Inicio",
      url: "/",
      icon: FiHome,
      isActive: true,
    },
    {
      title: "Descubrir",
      url: "/discover",
      icon: FiCompass,
    },
    {
      title: "Tendencias",
      url: "/trending",
      icon: FiTrendingUp,
    },
    {
      title: "Favoritos",
      url: "/favorites",
      icon: FiStar,
    },
    {
      title: "Administración",
      url: "#",
      icon: Settings,
      isActive: true,
      items: [
        {
          title: "Usuarios",
          url: "/users",
          icon: Users,
        },
        {
          title: "Roles y Permisos",
          url: "/roles",
          icon: Shield,
        },
        {
          title: "Iglesias y Células",
          url: "/churches",
          icon: Building,
        },
        {
          title: "Responsables",
          url: "/church-responsibles",
          icon: UserCog,
        },
        {
          title: "Configuración",
          url: "/settings",
          icon: Settings,
        },
      ],
    },
  ]

  return (
    <Drawer isOpen={isOpen} placement="left" onClose={onClose}>
      <DrawerOverlay />
      <DrawerContent bg={bg} borderRightWidth="1px" borderRightColor={borderColor}>
        <DrawerHeader borderBottomWidth="1px" borderBottomColor={borderColor}>
          <Flex align="center">
            <Box mr="4">
              <HamburgerIcon onClick={onClose} cursor="pointer" />
            </Box>
            <Text fontSize="xl" fontWeight="medium">
              Mi Aplicación
            </Text>
          </Flex>
        </DrawerHeader>
        <DrawerBody>
          {navMain.map((navItem, index) => (
            <Box key={index}>
              <NavItem icon={navItem.icon} title={navItem.title} url={navItem.url} active={navItem.isActive} />
              {navItem.items && (
                <Box ml="8">
                  {navItem.items.map((subNavItem, subIndex) => (
                    <NavItem key={subIndex} icon={subNavItem.icon} title={subNavItem.title} url={subNavItem.url} />
                  ))}
                </Box>
              )}
            </Box>
          ))}
          <Divider my="4" />
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  )
}

export { AppSidebar }
export default AppSidebar
