export interface Destination { id: string; name: string; /** Degrees east, degrees north. */ at: [number, number]; open?: boolean; /** Side on which the name is written, and how far away. */ side?: 'left' | 'right'; gap?: number }

/** Every place the journal leads to in the end. */
export const DESTINATIONS: Destination[] = [
  { id: 'ha-giang', name: 'Mã Pí Lèng', at: [105.4, 23.2] },
  { id: 'sa-pa', name: 'Sa Pa', at: [103.84, 22.33], side: 'left' },
  { id: 'ha-noi', name: 'Hà Nội', at: [105.85, 21.03], side: 'left' },
  { id: 'ha-long', name: 'Hạ Long', at: [107.05, 20.95], gap: 36 },
  { id: 'trang-an', name: 'Tràng An', at: [105.92, 20.25], side: 'left' },
  { id: 'hue', name: 'Huế', at: [107.58, 16.46], side: 'left' },
  { id: 'da-nang', name: 'Đà Nẵng', at: [108.2, 16.05] },
  { id: 'hoi-an', name: 'Hội An', at: [108.33, 15.75], side: 'left' },
  { id: 'buon-ma-thuot', name: 'Buôn Ma Thuột', at: [108.05, 12.67], side: 'left' },
  { id: 'nha-trang', name: 'Nha Trang', at: [109.19, 12.25], open: true },
  { id: 'da-lat', name: 'Đà Lạt', at: [108.44, 11.94], side: 'left' },
  { id: 'ho-chi-minh', name: 'TP. Hồ Chí Minh', at: [106.7, 10.78], side: 'left' },
  { id: 'cai-rang', name: 'Cái Răng', at: [105.75, 10] },
  { id: 'phu-quoc', name: 'Phú Quốc', at: [104, 10.2], side: 'left' },
]
