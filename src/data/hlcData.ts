export type MachineType = 's-boom' | 'z-boom' | 'scissor';
export type EnvironmentType = 'indoor' | 'outdoor';

export interface MachineSpec {
  id: MachineType;
  code: string;
  name: string;
  shortName: string;
  heightRange: string;
  minHeight: number;
  maxHeight: number;
  capacity: string;
  power: string;
  highlight: string;
  models: string[];
  description: string;
}

export const COMPANY_INFO = {
  legalName: 'CÔNG TY TNHH KỸ THUẬT ĐIỆN CƠ HLC',
  brand: 'HLC RENTAL',
  sloganPrimary: 'Uy tín, Chất lượng tạo nên Thương hiệu',
  sloganSecondary: 'Cùng HLC kiến tạo giá trị – Vươn tới thành công!',
  director: 'Mr. Lê Văn Hải',
  taxId: '0401950295',
  foundedYear: 2019,
  headquarters: 'Số 15, đường Đá Mọc 3, P. Hòa Minh, Q. Liên Chiểu, TP. Đà Nẵng',
  warehouse: 'Lô 25–27 A2, Đường Trường Sơn (QL14B), KDC Hòa Nhơn, Xã Hòa Nhơn, Huyện Hòa Vang, TP. Đà Nẵng',
  hotline1: '0984 437 839',
  hotline1Raw: '0984437839',
  hotline2: '0908 736 755',
  hotline2Raw: '0908736755',
  email: 'hlcrental@gmail.com',
  website: 'xenangnguoimientrung.com',
  regions: ['Đà Nẵng', 'Thừa Thiên Huế', 'Quảng Nam', 'Quảng Ngãi'],
  industrialParks: [
    'KCN Hòa Khánh',
    'KCN Liên Chiểu',
    'KCN Hòa Cầm',
    'KCNC Đà Nẵng',
    'KCN Điện Nam - Điện Ngọc',
    'KCN Chu Lai (Thaco)',
    'KKT Dung Quất',
    'KCN Phú Bài (Huế)',
  ],
};

export const MACHINES: Record<MachineType, MachineSpec> = {
  's-boom': {
    id: 's-boom',
    code: 'S-BOOM SERIES',
    name: 'Xe Nâng Người Boom Lift Cần Thẳng',
    shortName: 'S-Boom (26m–45m)',
    heightRange: '26m – 45m',
    minHeight: 26,
    maxHeight: 45,
    capacity: '230 – 450 kg',
    power: 'Diesel 4WD (Deutz / Kubota)',
    highlight: 'Tầm vươn ngang cực đại 24m, dẫn động 4 bánh vượt địa hình công trường.',
    models: ['JLG 860SJ (28m)', 'Genie S-85 (28m)', 'JLG 1200SJP (38m)', 'Genie SX-135 XC (43m)'],
    description:
      'Chuyên trị kết cấu thép nhà xưởng nhịp lớn, lắp đặt panel, bồn bể công nghiệp, cảng biển và dự án năng lượng ngoài trời.',
  },
  'z-boom': {
    id: 'z-boom',
    code: 'Z-BOOM SERIES',
    name: 'Xe Nâng Người Boom Lift Gấp Khúc',
    shortName: 'Z-Boom (16m–24m)',
    heightRange: '16m – 24m',
    minHeight: 16,
    maxHeight: 24,
    capacity: '227 – 250 kg',
    power: 'Điện AC / Diesel 4WD',
    highlight: 'Khớp gập chữ Z vươn vượt chướng ngại vật, đường ống & dây chuyền máy.',
    models: ['JLG E450AJ (16m)', 'Genie Z-45/25J (16m)', 'JLG 600AJ (20m)', 'Genie Z-62/40 (21m)'],
    description:
      'Linh hoạt tiếp cận các vị trí khuất tầm nhìn, luồn lách qua dầm thép, hệ thống PCCC, MEP và trần nhà máy đang vận hành.',
  },
  scissor: {
    id: 'scissor',
    code: 'SCISSOR SERIES',
    name: 'Xe Nâng Người Cắt Kéo',
    shortName: 'Scissor (8m–16m)',
    heightRange: '8m – 16m',
    minHeight: 8,
    maxHeight: 16,
    capacity: '230 – 680 kg',
    power: 'Ắc quy điện không khí thải (Lốp đặc không vết)',
    highlight: 'Sàn mở rộng 0.9m, vận hành êm ái trong nhà xưởng sạch & trung tâm thương mại.',
    models: ['Genie GS-2646 (10m)', 'JLG 3246ES (12m)', 'Haulotte Compact 14 (14m)', 'Dingli JCPT1614 (16m)'],
    description:
      'Lựa chọn tiêu chuẩn cho thi công M&E, PCCC, đèn chiếu sáng, sơn epoxy và bảo trì nhà máy tại các KCN.',
  },
};

export interface HeightRecommendation {
  machineType: MachineType;
  recommendedModel: string;
  workingHeight: number;
  environment: EnvironmentType;
  reason: string;
  specs: {
    label: string;
    value: string;
  }[];
}

export function getHeightRecommendation(
  height: number,
  env: EnvironmentType
): HeightRecommendation {
  if (height <= 16) {
    if (env === 'indoor') {
      const model =
        height <= 10
          ? 'Genie GS-2646 (10m Điện)'
          : height <= 12
          ? 'JLG 3246ES (12m Điện)'
          : height <= 14
          ? 'Haulotte Compact 14 (14m)'
          : 'Dingli JCPT1614 (16m)';
      return {
        machineType: 'scissor',
        recommendedModel: model,
        workingHeight: height,
        environment: env,
        reason:
          'Môi trường trong nhà xưởng cần xe điện không khí thải, bánh lốp đặc không để lại vết sàn và diện tích sàn thao tác rộng.',
        specs: [
          { label: 'Chiều cao làm việc', value: `${height}m (Max 16m)` },
          { label: 'Tải trọng giỏ', value: '320 kg (2 người + dụng cụ)' },
          { label: 'Động cơ', value: 'Điện 24V DC – Không tiếng ồn' },
          { label: 'Bề rộng xe', value: '1.17m (Qua cửa tiêu chuẩn)' },
        ],
      };
    }
    // Outdoor <= 16m -> Z-Boom 16m
    return {
      machineType: 'z-boom',
      recommendedModel: 'Genie Z-45/25J RT (16m 4WD)',
      workingHeight: height,
      environment: env,
      reason:
        'Thi công ngoài trời dưới 16m cần khả năng vượt chướng ngại vật, tầm với ngang ~7.5m và bánh địa hình 4WD bám dốc tốt.',
      specs: [
        { label: 'Chiều cao làm việc', value: `${height}m (Max 16m)` },
        { label: 'Tầm vươn ngang', value: '7.65m' },
        { label: 'Tải trọng giỏ', value: '227 kg' },
        { label: 'Dẫn động', value: 'Diesel 4WD / Khóa vi sai' },
      ],
    };
  }

  if (height <= 24) {
    const model =
      height <= 20
        ? env === 'indoor'
          ? 'JLG E600JP (20m Điện)'
          : 'JLG 600AJ (20m Diesel 4WD)'
        : 'Genie Z-62/40 (21m–24m)';
    return {
      machineType: 'z-boom',
      recommendedModel: model,
      workingHeight: height,
      environment: env,
      reason:
        env === 'indoor'
          ? 'Độ cao 17m–24m trong nhà xưởng phù hợp Z-Boom điện cần gập chữ Z giúp vươn qua dây chuyền sản xuất mà không cần dọn mặt bằng.'
          : 'Độ cao 17m–24m ngoài trời tối ưu với Z-Boom 4WD nhờ khả năng vươn vượt mái tôn, cột kèo và xoay toa 360° liên tục.',
      specs: [
        { label: 'Chiều cao làm việc', value: `${height}m (Max 24m)` },
        { label: 'Tầm vươn ngang', value: '12.4m' },
        { label: 'Tải trọng giỏ', value: '227 – 250 kg' },
        { label: 'Nguồn động lực', value: env === 'indoor' ? 'Điện AC/DC 48V' : 'Diesel Deutz 4WD' },
      ],
    };
  }

  // > 24m -> S-Boom 26m - 45m
  const model =
    height <= 28
      ? 'JLG 860SJ / Genie S-85 (28m)'
      : height <= 34
      ? 'JLG 1100S (35.5m)'
      : height <= 38
      ? 'JLG 1200SJP (38m)'
      : 'Genie SX-135 XC (43m–45m)';
  return {
    machineType: 's-boom',
    recommendedModel: model,
    workingHeight: height,
    environment: env,
    reason:
      'Trên 24m đòi hỏi độ cứng vững kết cấu tối đa và tầm vươn thẳng chính xác. Dòng S-Boom HLC trang bị ống lồng hạng nặng và trục mở rộng tự động.',
    specs: [
      { label: 'Chiều cao làm việc', value: `${height}m (Max 45m)` },
      { label: 'Tầm vươn ngang', value: height > 35 ? '24.4m' : '22.8m' },
      { label: 'Tải trọng giỏ', value: '230 – 450 kg (XC)' },
      { label: 'Ứng dụng chuẩn', value: env === 'indoor' ? 'Nhà máy lọc dầu / Hangar' : 'Kết cấu thép & Cảng biển' },
    ],
  };
}

export interface RecruitmentRole {
  id: string;
  title: string;
  department: string;
  location: string;
  salary: string;
  type: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
}

export const RECRUITMENT_ROLES: RecruitmentRole[] = [
  {
    id: 'marketing',
    title: 'Nhân Viên Marketing (B2B & Digital)',
    department: 'Phòng Kinh Doanh & Truyền Thông',
    location: 'Hòa Minh, Liên Chiểu / Hòa Nhơn, Đà Nẵng',
    salary: '10 – 16 Triệu + Thưởng KPI dự án',
    type: 'Toàn thời gian',
    summary:
      'Phụ trách xây dựng hình ảnh thương hiệu HLC RENTAL, quản trị kênh số và tiếp cận khách hàng nhà thầu xây dựng, M&E, KCN miền Trung.',
    responsibilities: [
      'Lập kế hoạch và triển khai nội dung trên Website (xenangnguoimientrung.com), Facebook, Zalo OA, TikTok/YouTube thực tế công trình.',
      'Chạy chiến dịch quảng cáo Google/Meta nhắm tới nhà thầu, ban quản lý KCN tại Đà Nẵng, Huế, Quảng Nam, Quảng Ngãi.',
      'Quay dựng video bàn giao xe tại công trường, thiết kế ấn phẩm hồ sơ năng lực B2B.',
    ],
    requirements: [
      'Tối thiểu 1 năm kinh nghiệm Marketing / Digital Marketing (ưu tiên ngành công nghiệp, cơ khí, xây dựng).',
      'Thành thạo công cụ thiết kế cơ bản (Canva/CapCut/Photoshop) và viết nội dung kỹ thuật rõ ràng.',
      'Chủ động, trung thực, sẵn sàng đi công trình ghi hình thực tế khi cần.',
    ],
    benefits: [
      'Lương cứng cạnh tranh + Thưởng doanh số theo hợp đồng.',
      'BHXH, BHYT đầy đủ theo quy định, du lịch & teambuilding hàng năm.',
      'Môi trường làm việc thực tế, trực tiếp cùng Ban Giám Đốc.',
    ],
  },
  {
    id: 'technician',
    title: 'Kỹ Thuật Viên Vận Hành & Bảo Trì Thiết Bị',
    department: 'Phòng Kỹ Thuật Cơ Điện & Thủy Lực',
    location: 'Kho Hòa Nhơn (QL14B) & Công trình Miền Trung',
    salary: '12 – 20 Triệu + Phụ cấp công tác & Tăng ca',
    type: 'Toàn thời gian',
    summary:
      'Thực hiện kiểm tra kỹ thuật, bảo dưỡng định kỳ, hướng dẫn vận hành an toàn và xử lý sự cố xe nâng người, xe nâng hàng, máy phát điện.',
    responsibilities: [
      'Kiểm tra PDI trước khi xuất kho tại Lô 25-27 A2 Hòa Nhơn và bàn giao hướng dẫn an toàn cho thợ lái công trình.',
      'Bảo dưỡng, sửa chữa hệ thống điện điều khiển (PLC/ECU), thủy lực, động cơ Diesel/Điện của các dòng Genie, JLG, Haulotte.',
      'Hỗ trợ kỹ thuật lưu động 24/7 tại các KCN: Hòa Khánh, Chu Lai, Dung Quất, Phú Bài.',
    ],
    requirements: [
      'Tốt nghiệp Trung cấp/Cao đẳng/Đại học chuyên ngành Điện công nghiệp, Cơ khí động lực, Ô tô hoặc Tự động hóa.',
      'Đọc hiểu sơ đồ mạch điện & thủy lực; ưu tiên ứng viên có kinh nghiệm sửa chữa xe nâng/máy công trình.',
      'Có sức khỏe tốt, tinh thần trách nhiệm cao và tuân thủ tuyệt đối an toàn lao động.',
    ],
    benefits: [
      'Thu nhập hấp dẫn theo tay nghề + Phụ cấp lưu động, ăn ở khi đi tỉnh.',
      'Được đào tạo chuyên sâu tài liệu hãng JLG, Genie, Haulotte.',
      'Trang bị đầy đủ bảo hộ lao động chuẩn công trường và chế độ BHXH đầy đủ.',
    ],
  },
];
