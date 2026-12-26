# ⏱️ Timesheet

**Bảng giờ làm** — theo dõi giờ làm, phân theo dự án, tuần/tháng.

## Tính năng

### 📋 Nhật ký
- Thêm buổi làm với ngày/dự án/giờ/ghi chú
- Tìm kiếm theo dự án/ghi chú
- Xóa buổi làm
- Stats: tổng giờ, tuần này, tháng này, số buổi
- Phân rã theo dự án (Frontend/Backend/Design/DevOps/Documentation)

## Cấu trúc
```
time-sheet/
├── index.html        # SPA 2 views (List / Add)
├── style.css         # Design system (clean indigo theme)
├── app.js            # State, render, add/delete
├── js/
│   ├── utils.js      # Pure helpers (breakdown, week/month totals)
│   └── data.js       # Seed entries
├── tests/            # 18 tests (node:test)
├── package.json
├── LICENSE
├── .gitignore
└── README.md
```

## Chạy test
```bash
npm test
```

**18 tests pass** ✓

## Dữ liệu localStorage
Key `time-sheet:state:v1` — JSON: `{ version, entries[] }`.

## License
MIT — xem file [LICENSE](./LICENSE).
