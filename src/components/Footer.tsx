import { useState } from 'react';
import { Check, Globe, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Footer({ onOpenAdmin }: { onOpenAdmin: () => void }) {
  const { subscribeNewsletter, backendOnline } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    try {
      await subscribeNewsletter(email.trim());
      setSubscribed(true);
      setEmail('');
    } catch {
      // handled gracefully
    }
  };

  return (
    <footer className="bg-[#172924] text-[#D7E0DC] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] flex items-center justify-center">
                <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" aria-hidden="true">
                  <path
                    d="M18 5C12.5 12 9.5 17 9.5 22a8.5 8.5 0 0 0 17 0c0-5-3-10-8.5-17Z"
                    fill="#1E352F"
                  />
                  <circle cx="15.5" cy="22.5" r="2.2" fill="#C26D3D" />
                </svg>
              </div>
              <div>
                <span className="font-editorial text-2xl font-bold tracking-wider text-[#FAF7F2] block leading-none">
                  SƯƠNG
                </span>
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#9FB2AA]">
                  Xưởng Pha Chế Thủ Công
                </span>
              </div>
            </div>
            <p className="text-sm text-[#B7C7C0] leading-relaxed max-w-sm">
              Trà trái cây tươi, cà phê đặc sản Việt Nam, Matcha Uji và nước ép lạnh ép mới mỗi
              sáng. Giao nhanh 25 phút tại TP. Hồ Chí Minh.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="#thuc-don"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C26D3D] flex items-center justify-center text-white transition-colors"
                aria-label="Website"
              >
                <Globe className="w-4 h-4" />
              </a>
              <a
                href="mailto:xinchaosuong@suongdrink.vn"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C26D3D] flex items-center justify-center text-white transition-colors"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-semibold text-[#FAF7F2] text-sm uppercase tracking-wider">
              Khám phá
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#thuc-don" className="hover:text-[#F3CFA0] transition-colors">
                  Thực đơn nước uống
                </a>
              </li>
              <li>
                <a href="#combo-uu-dai" className="hover:text-[#F3CFA0] transition-colors">
                  Combo tiết kiệm
                </a>
              </li>
              <li>
                <a href="#cau-chuyen" className="hover:text-[#F3CFA0] transition-colors">
                  Câu chuyện thương hiệu
                </a>
              </li>
              <li>
                <a href="#cua-hang" className="hover:text-[#F3CFA0] transition-colors">
                  Hệ thống chi nhánh
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-semibold text-[#FAF7F2] text-sm uppercase tracking-wider">
              Liên hệ đặt hàng
            </h4>
            <ul className="space-y-2.5 text-sm text-[#B7C7C0]">
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-[#F3CFA0] mt-0.5 shrink-0" />
                <span>Hotline giao nhanh: 1900 6886 (07:00 – 23:00)</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#F3CFA0] mt-0.5 shrink-0" />
                <span>Flagship: 42 Tôn Thất Thiệp, P. Bến Nghé, Q.1, TP.HCM</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-[#F3CFA0] mt-0.5 shrink-0" />
                <span>xinchaosuong@suongdrink.vn</span>
              </li>
            </ul>
          </div>

          {/* Member Club Newsletter */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-semibold text-[#FAF7F2] text-sm uppercase tracking-wider">
              SƯƠNG Club — Nhận ưu đãi
            </h4>
            <p className="text-xs text-[#B7C7C0] leading-relaxed">
              Đăng ký nhận thực đơn món mới theo mùa và ưu đãi thành viên hằng tuần.
            </p>
            {subscribed ? (
              <div className="p-3.5 rounded-2xl bg-[#2E7D5A]/25 border border-[#4E9F7B]/40 text-xs text-[#E4F7EE] flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>Đăng ký thành công! Cảm ơn bạn đã đồng hành cùng SƯƠNG.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email của bạn..."
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-full bg-white/10 border border-white/15 text-xs text-white placeholder:text-[#9FB2AA] focus:outline-none focus:border-[#F3CFA0]"
                />
                <button
                  type="submit"
                  aria-label="Đăng ký nhận ưu đãi"
                  className="w-10 h-10 rounded-full bg-[#C26D3D] hover:bg-[#D57D4B] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8FA39B]">
          <p>© 2026 SƯƠNG — Xưởng Pha Chế Thủ Công. Bảo lưu mọi quyền.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  backendOnline ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {backendOnline ? 'Backend API + SQLite Online' : 'Chế độ ngoại tuyến'}
            </span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#F3CFA0] hover:underline font-medium cursor-pointer"
            >
              Quản trị cửa hàng
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
