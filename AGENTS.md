# Chuông hết giờ

- Mọi tính năng có đồng hồ đếm ngược dùng chung luồng hẹn giờ trong `app.js`, gồm chuông hai nốt khi thời gian về `00:00`.
- Mở khóa âm thanh từ thao tác bấm Bắt đầu hoặc Tiếp tục. Phát chuông đúng một lần khi bộ đếm hết giờ. Tạm dừng và đặt lại đều giữ im lặng.
- Giữ thông báo hoàn tất trên giao diện để người dùng vẫn thấy kết quả nếu trình duyệt chặn âm thanh. Chuông cần dùng được ngoại tuyến.
- Khi thêm trang hẹn giờ, đưa trang vào danh sách lưu ngoại tuyến và tuyến điều hướng trong `sw.js`. Tăng phiên bản bộ nhớ đệm khi cập nhật các tệp đã lưu.

# Hoạt họa 3D cho tính năng mới

- Mỗi tính năng mới cần có một cảnh hoạt họa 3D riêng, phù hợp với hành động của nó. Dùng Three.js đi kèm tại `assets/three-r187.min.mjs` và gắn cảnh vào trang với `mountMascot(createScene)` từ `mascot.mjs`. Dùng `createMascotStage(canvas, cameraX)` nếu phù hợp với bố cục. Xem `tooth-scene.mjs` hoặc `laundry-scene.mjs` để theo mẫu `resize(width, height, pixelRatio)` và `draw(state, seconds)`.
- Với tính năng có đồng hồ, dùng trạng thái từ `#stage[data-state]` do `app.js` cập nhật. Hoạt họa chạy suốt thời gian đếm ngược, giữ đúng khung hình khi tạm dừng, nối tiếp khi chạy lại và có cảnh hoàn tất.
- Có ảnh chờ và các dải khung hình WebP kết xuất từ cảnh 3D để trình duyệt thiếu WebGL 2 vẫn thấy hoạt họa. Gắn tài nguyên bằng các biến `--mascot-ready`, `--mascot-running`, `--mascot-done` và `--mascot-cycle` trong `styles.css`. Kết xuất 14 khung ngang cùng tỷ lệ 6:5 cho mỗi dải và đặt `--mascot-cycle` bằng thời lượng vòng lặp. Dùng khung tĩnh khi người dùng bật chế độ giảm chuyển động.
- Đưa mô-đun và tài nguyên của cảnh vào bộ nhớ đệm trong `sw.js`. Kiểm tra bố cục trên màn hình nhỏ, tạm dừng và tiếp tục, tải ngoại tuyến, cùng chế độ dự phòng thiếu WebGL trước khi hoàn tất.
