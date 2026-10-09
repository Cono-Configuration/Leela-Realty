export interface Project {
  name: string;
  type: "Residential" | "Commercial";
  location: string;
  tag: string;
  image: string;
  drive: string;
  description: string;
}

export const projects: Project[] = [
  {
    name: "Yashodhan",
    type: "Residential",
    location: "Maharashtra",
    tag: "Featured Residence",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=88",
    drive:
      "https://drive.google.com/drive/folders/1_cUCkLPxK6uehjBuOLrGQalJK6ervr2x?usp=drive_link",
    description:
      "Explore the Yashodhan project media and connect with Leela Realty for verified project information, current availability and site visits.",
  },
  {
    name: "Kiara",
    type: "Residential",
    location: "Maharashtra",
    tag: "Residential",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=88",
    drive:
      "https://drive.google.com/drive/folders/1PDCEA973Fz9K4koXTUiecANdiINkoiAE?usp=drive_link",
    description:
      "Explore the Kiara project media and connect with Leela Realty for verified project information, current availability and site visits.",
  },
  {
    name: "Aum Residences",
    type: "Residential",
    location: "Maharashtra",
    tag: "Residential",
    image:
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1800&q=88",
    drive:
      "https://drive.google.com/drive/folders/1kYS4MztawaIlx0oNJ4amFCZSAr6VsQwj?usp=drive_link",
    description:
      "Explore Aum Residences and contact Leela Realty for verified project information and the latest availability.",
  },
  {
    name: "Fia Aangan",
    type: "Residential",
    location: "Maharashtra",
    tag: "Residential",
    image:
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1800&q=88",
    drive:
      "https://drive.google.com/drive/folders/1J_L9ReH9o1ncBogHjR0UTZSgIjaGCkxF?usp=drive_link",
    description:
      "Explore Fia Aangan and speak with the Leela Realty team for verified project details, current availability and site visits.",
  },
  {
    name: "Jeevika Heights",
    type: "Residential",
    location: "Maharashtra",
    tag: "Residential",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=88",
    drive:
      "https://drive.google.com/drive/folders/1wCDRCkZW3J_XLwH7PgaI6NYYYwhq0O9f?usp=drive_link",
    description:
      "Explore Jeevika Heights and contact Leela Realty for verified project information and the latest availability.",
  },
  {
    name: "Shops / Commercial",
    type: "Commercial",
    location: "Maharashtra",
    tag: "Commercial",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1800&q=88",
    drive:
      "https://drive.google.com/drive/folders/1Uzmk5BrlByXwaxxCjmIAcJVuDLjpqdjt?usp=drive_link",
    description:
      "Explore Leela Realty commercial opportunities for shops and business requirements, then contact the team for current options.",
  },
];
