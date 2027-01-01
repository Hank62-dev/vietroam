export interface Destination { id: string; name: string; /** Province or city since the merger of July 2025. */ province: string; /** Degrees east, degrees north. */ at: [number, number]; open?: boolean }

/** Every place the journal leads to in the end, in the order of grandfather's journey from north to south. */
export const DESTINATIONS: Destination[] = [
  { id: 'ha-giang', name: 'Mã Pí Lèng', province: 'Tuyên Quang', at: [105.4, 23.2], open: true },
  { id: 'ban-gioc', name: 'Bản Giốc', province: 'Cao Bằng', at: [106.72, 22.85], open: true },
  { id: 'sa-pa', name: 'Sa Pa', province: 'Lào Cai', at: [103.84, 22.33], open: true },
  { id: 'ha-noi', name: 'Hà Nội', province: 'Hà Nội', at: [105.85, 21.03], open: true },
  { id: 'ha-long', name: 'Hạ Long', province: 'Quảng Ninh', at: [107.05, 20.95], open: true },
  { id: 'trang-an', name: 'Tràng An', province: 'Ninh Bình', at: [105.92, 20.25], open: true },
  { id: 'hue', name: 'Huế', province: 'Huế', at: [107.58, 16.46], open: true },
  { id: 'da-nang', name: 'Đà Nẵng', province: 'Đà Nẵng', at: [108.2, 16.05], open: true },
  { id: 'hoi-an', name: 'Hội An', province: 'Đà Nẵng', at: [108.33, 15.88], open: true },
  { id: 'pleiku', name: 'Pleiku', province: 'Gia Lai', at: [108.0, 13.98], open: true },
  { id: 'buon-ma-thuot', name: 'Buôn Ma Thuột', province: 'Đắk Lắk', at: [108.05, 12.67], open: true },
  { id: 'nha-trang', name: 'Nha Trang', province: 'Khánh Hòa', at: [109.17, 12.25], open: true },
  { id: 'da-lat', name: 'Đà Lạt', province: 'Lâm Đồng', at: [108.44, 11.94], open: true },
  { id: 'mui-ne', name: 'Mũi Né', province: 'Lâm Đồng', at: [108.29, 10.94], open: true },
  { id: 'ho-chi-minh', name: 'TP. Hồ Chí Minh', province: 'TP. Hồ Chí Minh', at: [106.7, 10.78], open: true },
  { id: 'tra-su', name: 'Trà Sư', province: 'An Giang', at: [105.06, 10.58], open: true },
  { id: 'cai-rang', name: 'Cái Răng', province: 'Cần Thơ', at: [105.75, 10], open: true },
  { id: 'phu-quoc', name: 'Phú Quốc', province: 'An Giang', at: [104, 10.2], open: true },
]
