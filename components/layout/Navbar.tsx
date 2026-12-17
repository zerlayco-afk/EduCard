import { getUser } from "@/lib/server/auth";
import { NavbarClient } from "./NavbarClient";

export async function Navbar() {
  const user = await getUser();
  return <NavbarClient user={user ? { name: user.full_name.split(" ")[0], admin: user.role === "admin" } : null} />;
}
