import type { Metadata } from "next";
import { LostFloor } from "@/components/organisms/LostFloor";

export const metadata: Metadata = {
  title: "404 | Ignacio Mansilla Derqui",
  description: "The requested page does not exist.",
  robots: { index: false, follow: false },
};

export const NotFound = () => (
  <LostFloor
    code="404"
    title="This floor doesn't exist"
    text="IMD pressed every button, but the building only has six floors and a roof. Head back down and take the tour from the street."
  />
);

export default NotFound;
