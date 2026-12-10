export const SITE = {
  name: "Conic Computer",
  shortName: "Conic",
  domain: "https://coniccomputer.vn",
  tagline: "Trung Tâm Sửa Chữa Laptop, MacBook & PC Uy Tín Tại Bình Chánh – Bình Hưng, TP.HCM",
  description:
    "Conic Computer chuyên sửa chữa Laptop, MacBook, PC lấy liền tại KDC Conic 13B, Xã Bình Hưng (Phong Phú, Bình Chánh cũ), TP.HCM. Kiểm tra miễn phí 100%, ký tên linh kiện minh bạch, bảo hành 1–36 tháng theo hạng mục. Hotline/Zalo: 0973.535.854.",
  phoneDisplay: "0973.535.854",
  phoneHref: "tel:+84973535854",
  phoneRaw: "+84973535854",
  zaloHref: "https://zalo.me/0973535854",
  whatsappHref: "https://wa.link/ecoqdj",
  facebookHref: "https://www.facebook.com/profile.php?id=61588484714179",
  email: "icepham89@gmail.com",
  emailHref: "mailto:icepham89@gmail.com",
  address:
    "Block G15, Chung cư Conic, KDC Conic 13B, Nguyễn Văn Linh, Xã Bình Hưng, TP.HCM (Phong Phú, Bình Chánh cũ)",
  addressShort: "Block G15, KDC Conic 13B, Xã Bình Hưng (Bình Chánh cũ), TP.HCM",
  workingHours: "08:00 – 20:00 (Thứ 2 – Chủ Nhật)",
  mapEmbedSrc:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4389.936387521089!2d106.642501!3d10.710147!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8660e41106dbfcb7%3A0x3bffe5bcaad2bfac!2sConic%20Computer!5e1!3m2!1svi!2s!4v1796863844028!5m2!1svi!2s",
  mapDirectHref: "https://maps.app.goo.gl/DoLiZyyJKfnfZ5YJ9",
  geo: {
    latitude: 10.710147,
    longitude: 106.642501,
  },
  crmHref: "https://coniccomputer-crm.onrender.com/",
  deviceTestHref: "/device-test/",
  logoSvg: "/images/logo/logo.png",
  logoPng: "/images/logo/logo.png",
  iconPng: "/images/logo/icon.png",
  experienceYears: "15+",
} as const;

export const NAV_SERVICES = [
  {
    label: "Sửa Laptop",
    href: "/sua-laptop/",
    shortDesc: "Sửa nguồn, main, thay màn hình, pin, phím lấy liền",
  },
  {
    label: "Sửa MacBook",
    href: "/sua-macbook/",
    shortDesc: "MacBook Air/Pro Intel & M1/M2/M3, ép cáp Flexgate",
  },
  {
    label: "Sửa PC & Linh Kiện",
    href: "/sua-linh-kien-pc/",
    shortDesc: "Sửa mainboard, VGA, nguồn PSU, vệ sinh case PC",
  },
  {
    label: "Cài Win & Phần Mềm",
    href: "/cai-win-phan-mem/",
    shortDesc: "Cài Windows 10/11, macOS, phần mềm văn phòng & đồ họa",
  },
  {
    label: "Cứu Dữ Liệu",
    href: "/cuu-du-lieu/",
    shortDesc: "Phục hồi dữ liệu ổ cứng HDD, SSD, USB an toàn bảo mật",
  },
  {
    label: "Nâng Cấp RAM & SSD",
    href: "/nang-cap-may-tinh/",
    shortDesc: "Nâng cấp SSD NVMe, RAM DDR4/DDR5 tăng tốc máy tức thì",
  },
] as const;

export const NAV_LINKS = [
  { label: "Device Test", href: SITE.deviceTestHref, external: false, openInNewTab: false },
  { label: "Thông Tin Khách Hàng", href: SITE.crmHref, external: true, openInNewTab: true },
  { label: "Tin tức", href: "/tai-nguyen/", external: false, openInNewTab: false },
  { label: "Về chúng tôi", href: "/ve-chung-toi/", external: false, openInNewTab: false },
  { label: "Liên hệ", href: "/lien-he/", external: false, openInNewTab: false },
] as const;
