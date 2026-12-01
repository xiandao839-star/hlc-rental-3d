export type MachineType = 's-boom' | 'z-boom' | 'scissor';
export type EnvironmentType = 'indoor' | 'outdoor';
export type CatalogMode = 'rental' | 'sales';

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
    highlight: 'Tầm vươn ngang 24m, dẫn động 4 bánh vượt địa hình công trường.',
    models: ['JLG 860SJ (28m)', 'Genie S-85 (28m)', 'JLG 1200SJP (38m)', 'Genie SX-135 XC (43m)'],
    description:
      'Chuyên thi công kết cấu thép nhà xưởng nhịp lớn, lắp đặt panel, bồn bể công nghiệp, cảng biển và dự án ngoài trời.',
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
    highlight: 'Khớp gập chữ Z vượt chướng ngại vật, đường ống & dây chuyền máy.',
    models: ['JLG E450AJ (16m)', 'Genie Z-45/25J (16m)', 'JLG 600AJ (20m)', 'Genie Z-62/40 (21m)'],
    description:
      'Tiếp cận vị trí khuất tầm nhìn, luồn lách qua dầm thép, hệ thống PCCC, MEP và trần nhà máy đang vận hành.',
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
    power: 'Ắc quy điện (Lốp đặc không vết)',
    highlight: 'Sàn mở rộng 0.9m, không khí thải, tiêu chuẩn thi công trong nhà xưởng.',
    models: ['Genie GS-2646 (10m)', 'JLG 3246ES (12m)', 'Haulotte Compact 14 (14m)', 'Dingli JCPT1614 (16m)'],
    description:
      'Tiêu chuẩn cho thi công cơ điện M&E, PCCC, chiếu sáng, sơn epoxy và bảo trì nhà máy tại các KCN Miền Trung.',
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
          'Mặt bằng trong nhà xưởng yêu cầu xe điện không khí thải, bánh lốp đặc không để lại vết sàn và diện tích sàn thao tác rộng.',
        specs: [
          { label: 'Chiều cao làm việc', value: `${height}m (Max 16m)` },
          { label: 'Tải trọng giỏ', value: '320 kg' },
          { label: 'Động cơ', value: 'Điện 24V DC' },
          { label: 'Bề rộng xe', value: '1.17m' },
        ],
      };
    }
    return {
      machineType: 'z-boom',
      recommendedModel: 'Genie Z-45/25J RT (16m 4WD)',
      workingHeight: height,
      environment: env,
      reason:
        'Thi công ngoài trời dưới 16m cần khả năng vươn vượt chướng ngại vật, tầm với ngang 7.65m và bánh địa hình 4WD bám dốc tốt.',
      specs: [
        { label: 'Chiều cao làm việc', value: `${height}m (Max 16m)` },
        { label: 'Tầm vươn ngang', value: '7.65m' },
        { label: 'Tải trọng giỏ', value: '227 kg' },
        { label: 'Động cơ', value: 'Diesel 4WD' },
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
          ? 'Cao độ 17m–24m trong nhà xưởng dùng Z-Boom điện cần gập chữ Z vươn qua dây chuyền sản xuất mà không cần dọn mặt bằng.'
          : 'Cao độ 17m–24m ngoài trời dùng Z-Boom 4WD vươn vượt mái tôn, cột kèo và xoay toa 360° liên tục.',
      specs: [
        { label: 'Chiều cao làm việc', value: `${height}m (Max 24m)` },
        { label: 'Tầm vươn ngang', value: '12.4m' },
        { label: 'Tải trọng giỏ', value: '227 – 250 kg' },
        { label: 'Động cơ', value: env === 'indoor' ? 'Điện AC/DC 48V' : 'Diesel Deutz 4WD' },
      ],
    };
  }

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
      'Cao độ trên 24m yêu cầu độ cứng vững kết cấu và tầm vươn thẳng chính xác. Dòng S-Boom HLC trang bị ống lồng hạng nặng và trục mở rộng tự động.',
    specs: [
      { label: 'Chiều cao làm việc', value: `${height}m (Max 45m)` },
      { label: 'Tầm vươn ngang', value: height > 35 ? '24.4m' : '22.8m' },
      { label: 'Tải trọng giỏ', value: '230 – 450 kg' },
      { label: 'Động cơ', value: 'Diesel 4WD' },
    ],
  };
}

export interface FleetCatalogItem {
  id: string;
  category: 'scissor' | 'z-boom' | 's-boom' | 'forklift' | 'generator';
  model: string;
  brand: string;
  typeLabel: string;
  workingHeight: string;
  horizontalReach: string;
  capacity: string;
  engine: string;
  status: string;
  rentalTerms: string;
  salesCondition: string;
  previewMachine?: MachineType;
}

export const FLEET_CATALOG: FleetCatalogItem[] = [
  {
    id: 'gs-2646',
    category: 'scissor',
    model: 'Genie GS-2646 / JLG 2646ES',
    brand: 'Genie / JLG (Mỹ)',
    typeLabel: 'Xe nâng Cắt kéo 10m',
    workingHeight: '10.0 m',
    horizontalReach: 'Sàn mở rộng +0.91 m',
    capacity: '454 kg',
    engine: 'Điện 24V DC (Lốp không vết)',
    status: 'Sẵn kho Hòa Nhơn',
    rentalTerms: 'Thuê theo ca / tuần / tháng',
    salesCondition: 'Xe bãi Mỹ đã kiểm định & bảo dưỡng',
    previewMachine: 'scissor',
  },
  {
    id: 'jlg-3246es',
    category: 'scissor',
    model: 'JLG 3246ES / Haulotte Compact 14',
    brand: 'JLG / Haulotte',
    typeLabel: 'Xe nâng Cắt kéo 12m – 14m',
    workingHeight: '12.0 m – 14.0 m',
    horizontalReach: 'Sàn mở rộng +0.91 m',
    capacity: '320 kg – 350 kg',
    engine: 'Điện 24V DC (Không khí thải)',
    status: 'Sẵn kho Hòa Nhơn',
    rentalTerms: 'Thuê theo ca / tuần / tháng',
    salesCondition: 'Xe mới 100% & Xe bãi kiểm định',
    previewMachine: 'scissor',
  },
  {
    id: 'dingli-16m',
    category: 'scissor',
    model: 'Dingli JCPT1614DC (16m)',
    brand: 'Dingli',
    typeLabel: 'Xe nâng Cắt kéo 16m',
    workingHeight: '15.7 m – 16.0 m',
    horizontalReach: 'Sàn mở rộng +0.90 m',
    capacity: '250 kg',
    engine: 'Điện 48V DC / Ắc quy Lithium',
    status: 'Sẵn kho Hòa Nhơn',
    rentalTerms: 'Thuê theo ca / tuần / tháng',
    salesCondition: 'Xe mới 100% nhập khẩu nguyên chiếc',
    previewMachine: 'scissor',
  },
  {
    id: 'genie-z45',
    category: 'z-boom',
    model: 'Genie Z-45/25J RT / JLG 450AJ',
    brand: 'Genie / JLG (Mỹ)',
    typeLabel: 'Boom Lift Gấp khúc 16m',
    workingHeight: '16.0 m',
    horizontalReach: '7.65 m',
    capacity: '227 kg',
    engine: 'Diesel 4WD / Điện 48V',
    status: 'Sẵn kho Hòa Nhơn',
    rentalTerms: 'Thuê theo ca / tuần / tháng',
    salesCondition: 'Xe bãi nhập khẩu Mỹ, đầy đủ CO/CQ',
    previewMachine: 'z-boom',
  },
  {
    id: 'jlg-600aj',
    category: 'z-boom',
    model: 'JLG 600AJ / Genie Z-62/40',
    brand: 'JLG / Genie (Mỹ)',
    typeLabel: 'Boom Lift Gấp khúc 20m – 21m',
    workingHeight: '20.4 m – 21.0 m',
    horizontalReach: '12.1 m – 12.4 m',
    capacity: '230 kg',
    engine: 'Diesel Deutz 4WD (Xoay 360°)',
    status: 'Sẵn kho Hòa Nhơn',
    rentalTerms: 'Thuê theo ca / tuần / tháng',
    salesCondition: 'Xe bãi đã kiểm định, bảo hành HLC',
    previewMachine: 'z-boom',
  },
  {
    id: 'jlg-860sj',
    category: 's-boom',
    model: 'JLG 860SJ / Genie S-85',
    brand: 'JLG / Genie (Mỹ)',
    typeLabel: 'Boom Lift Cần thẳng 28m',
    workingHeight: '28.2 m',
    horizontalReach: '22.86 m',
    capacity: '230 kg',
    engine: 'Diesel 4WD (Deutz / Perkins)',
    status: 'Sẵn kho Hòa Nhơn',
    rentalTerms: 'Thuê theo tuần / tháng / dự án',
    salesCondition: 'Xe bãi tuyển chọn, kiểm định an toàn',
    previewMachine: 's-boom',
  },
  {
    id: 'genie-sx135',
    category: 's-boom',
    model: 'JLG 1200SJP / Genie SX-135 XC',
    brand: 'JLG / Genie (Mỹ)',
    typeLabel: 'Boom Lift Siêu cao 38m – 43m',
    workingHeight: '38.7 m – 43.1 m',
    horizontalReach: '22.8 m – 24.4 m',
    capacity: '300 kg – 454 kg (XC)',
    engine: 'Diesel 4WD hạng nặng',
    status: 'Sẵn kho Hòa Nhơn',
    rentalTerms: 'Thuê theo tuần / tháng / dự án',
    salesCondition: 'Đặt hàng nhập khẩu trực tiếp & sẵn kho',
    previewMachine: 's-boom',
  },
  {
    id: 'forklift-3t-15t',
    category: 'forklift',
    model: 'Xe Nâng Hàng Toyota / Komatsu / TCM',
    brand: 'Nhật Bản',
    typeLabel: 'Xe Nâng Hàng 2.5T – 15T',
    workingHeight: '3.0 m – 6.0 m (Khung nâng)',
    horizontalReach: 'Càng tiêu chuẩn / Dịch càng',
    capacity: '2.5 Tấn – 15 Tấn',
    engine: 'Diesel / Điện 48V–80V',
    status: 'Sẵn kho Hòa Nhơn',
    rentalTerms: 'Thuê theo ca / tuần / tháng',
    salesCondition: 'Xe bãi Nhật chính ngạch, kiểm định sẵn',
  },
  {
    id: 'gen-50-1000',
    category: 'generator',
    model: 'Máy Phát Điện Cummins / Denyo / Mitsubishi',
    brand: 'Mỹ / Nhật Bản',
    typeLabel: 'Máy Phát Điện 3 Pha Cách Âm',
    workingHeight: '3 Pha · 380V / 50Hz',
    horizontalReach: 'Tủ ATS tự động',
    capacity: '50 kVA – 1000 kVA',
    engine: 'Diesel công nghiệp tiết kiệm nhiên liệu',
    status: 'Sẵn kho Hòa Nhơn',
    rentalTerms: 'Thuê theo ngày / tuần / tháng',
    salesCondition: 'Máy mới & máy bãi Nhật vỏ chống ồn',
  },
];
