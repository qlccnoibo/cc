# Mở tab Cá nhân từ bảng Tổng công NV

Nguồn: MAIN.rar chuẩn ngày 23/11/2026; giữ bản sửa đảo nút Thống kê đã thực hiện sau đó.

## Thay đổi
- Tên nhân viên trong Thống kê > Tổng công NV là nút có thể nhấn, hỗ trợ bàn phím.
- Nhấn tên mở tab Cá nhân, điền đúng tên nhân viên đầy đủ (kể cả mã trong ngoặc), và hiển thị chi tiết chấm công.
- Bộ lọc tháng được chuyển theo tháng đang chọn ở Tổng công NV; nếu chọn 'Tất cả dữ liệu đã tải', tab Cá nhân được chuyển sang 'Tất cả' (có thể truy vấn Firebase lâu hơn).
- Giữ nguyên số công, ngày nghỉ, dữ liệu IndexedDB/Firebase. Không ghi dữ liệu.
- Giữ bản sửa trước: tô sáng chính xác nút Tổng công NV và Cặp đôi.
- Tránh mất tên khi autocomplete tab Cá nhân khởi tạo trễ.

## Cập nhật
Sao lưu website hiện tại, sau đó thay app.js, cong-nhan-vien.js, style.css và index.html từ gói này. Các file phụ còn lại giữ như MAIN.rar. Để bảo đảm đồng nhất có thể upload toàn bộ file từ ZIP; không thay đổi data.json bằng dữ liệu thực tế của bạn nếu data.json trên hosting khác bản gốc. KHÔNG xóa cache IndexedDB để cập nhật.

## Kiểm thử
1. Thống kê > Tổng công NV, chọn một tháng cũ (ví dụ 2026-11).
2. Nhấn tên nhân viên. Tab Cá nhân mở, tên được điền, tháng khớp, chi tiết hiển thị.
3. Quay lại Tổng công NV, chọn người khác; kiểm tra tên và dữ liệu đổi đúng.
4. Kiểm tra cả máy tính lẫn điện thoại, và quay lại các nút Tổng công/Cặp đôi.

Đã kiểm tra cú pháp JavaScript bằng node --check; chưa chạy với Firebase thật.
