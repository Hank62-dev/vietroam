import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'
import { CITY, JETTY, onSand, VATS } from './land'
import { QUAY } from './layout'

const FLOOR = CITY + 0.05

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'phu-quoc-go-ghe', sketchId: 'mat-troi-moc-tu-bien', giverId: 'chi-lanh', craft: 'pick', thing: 'net', prompt: t('Gỡ ghẹ'),
    title: t('Gỡ ghẹ cho chị Lành'), goal: t('Lưới mới kéo lên còn dính đầy ghẹ. Gỡ ba tay lưới phơi trên bãi.'),
    at: [onSand(-3, -103.4), onSand(-10, -102.6), onSand(-17, -103.8)],
    where: t('Bãi Hàm Ninh, bờ đông của đảo'),
    rumour: t('Muốn coi mặt trời mọc thì băng qua đảo, xuống Hàm Ninh. Chị Lành ở đó gỡ ghẹ từ khuya, tay không kịp nghỉ.'),
    ask: [them(t('Ghẹ vô lưới nhiều quá mà chồng chị còn neo ghe ngoài kia. Em rảnh tay hông?')), them(t('Cầm phía sau mai, gỡ từng chân ra. Đừng giật, rách lưới là tối nay khỏi đi.')), me(t('Em làm được, mà chị canh giùm mấy cái càng nha.'))],
    remind: t('Còn lưới chưa gỡ kìa em. Con nào ôm trứng thì để riêng, lát chị thả lại.'),
    thanks: [them(t('Sạch trơn! Lưới còn nguyên, hơn cả thằng con chị.')), them(t('Trang giấy trắng đó hả? Em đứng bên phải chân cầu, nhìn dọc theo cầu ra khơi. Mặt trời đội biển lên ngay đầu cầu, chừng năm rưỡi sáng.'))],
  },
  {
    id: 'phu-quoc-nuoc-mam', sketchId: 'hang-thung-go', giverId: 'ong-tam-thung', craft: 'water', thing: 'vat', prompt: t('Tưới nước mắm lên thùng'),
    title: t('Đảo thùng với ông Tám'), goal: t('Múc nước mắm vừa rút, tưới lại lên mặt ba thùng nhỏ cho đều.'),
    at: [[VATS.x - 12, FLOOR, VATS.z - 2.7], [VATS.x - 2.6, FLOOR, VATS.z + 2.7], [VATS.x + 6.6, FLOOR, VATS.z - 2.7]],
    where: t('Nhà thùng nước mắm, giữa đảo'),
    rumour: t('Có một trang dính mùi nước mắm phải không? Vậy thì tới nhà thùng của ông Tám. Ông đang đảo thùng một mình.'),
    ask: [them(t('Hít một hơi đi con. Ai chịu được mùi này mới vô nhà thùng được.')), them(t('Cá cơm với muối nằm trong thùng cả năm trời. Nước rút ra ở dưới, mình tưới lại lên trên, vậy hoài thì mới ngon. Con tưới giùm ông ba thùng nhỏ nghen.')), me(t('Dạ. Con thấy thơm mà ông!'))],
    remind: t('Tưới đều tay, đừng đổ một chỗ. Nước mắm nó biết ai làm vội đó con.'),
    thanks: [them(t('Khéo! Bữa nào mẻ này ra, ông để dành con một chai.')), them(t('Con đứng ngay cửa phía tây, giữa hai hàng thùng, ngó suốt vô trong. Người ta tới đây ai cũng nín thinh ở chỗ đó, chắc tại đẹp, mà cũng chắc tại nín thở.'))],
  },
  {
    id: 'phu-quoc-cau-muc', sketchId: 'mat-troi-lan-xuong-bien', giverId: 'anh-khoi', craft: 'fish', thing: 'squid', prompt: t('Thả câu mực'),
    title: t('Câu mực với anh Khơi'), goal: t('Câu một con mực ở đầu cầu cảng.'),
    at: [[JETTY.x + 0.6, QUAY, JETTY.z1 - 0.9]], yaw: Math.PI,
    where: t('Đầu cầu cảng, bờ tây'),
    rumour: t('Hoàng hôn thì hỏi anh Khơi ngoài cầu cảng. Ảnh coi mặt trời lặn mỗi ngày trước khi đi câu mực, chỗ nào đẹp ảnh rành hết.'),
    ask: [them(t('Tối nay tui ra khơi, giờ kiếm con mực thử nước coi sao. Bạn câu giùm một con được hông?')), them(t('Mực nó không đớp như cá, nó ôm mồi. Thấy phao trĩu xuống thì giật nhẹ rồi thu đều tay.')), me(t('Đưa cần đây, tui thử.'))],
    remind: t('Mực thích ánh đèn, càng tối càng dễ. Mà ban ngày kiên nhẫn chút cũng có.'),
    thanks: [them(t('Dính rồi! Coi chừng nó phun mực vô áo. Con này nướng muối ớt là hết sẩy.')), them(t('Muốn coi mặt trời lặn thì về phía Dinh Cậu, đứng trên bãi cát, bên trái lối đi, nhìn ra mỏm đá. Chừng năm rưỡi chiều trở đi. Đừng tới trễ, nó lặn lẹ lắm.'))],
  },
]
