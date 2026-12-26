import { ArrowRight, Clock, Leaf, Sparkles, Star } from 'lucide-react';
import { formatVND } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { Drink } from '../types';

interface HeroProps {
  onSelectFeaturedDrink: (drink: Drink) => void;
}

export function Hero({ onSelectFeaturedDrink }: HeroProps) {
  const { drinks } = useStore();
  const featuredDrink = drinks.find((d) => d.id === 'matcha-latte-kem-muoi') ?? drinks[0];

  return (
    <section className="relative overflow-hidden bg-[#FAF7F2] pt-8 pb-16 lg:pt-14 lg:pb-24">
      {/* Subtle decorative warm radial aura */}
      <div
        className="pointer-events-none absolute -top-24 right-0 w-[560px] h-[560px] rounded-full opacity-50 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(217,155,67,0.18) 0%, rgba(126,154,141,0.12) 48%, transparent 72%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 space-y-7 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F2ECE1] border border-[#E6DDD0] text-xs font-medium text-[#1E352F]">
              <Sparkles className="w-3.5 h-3.5 text-[#C26D3D]" />
              <span>Bộ sưu tập Mùa Nắng 2026 • Pha mới từng ly</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.12] tracking-tight text-[#1E352F]">
              Từng giọt trà{' '}
              <span className="italic font-medium text-[#C26D3D]">ủ lạnh thủ công</span>, giao
              tươi mát đến tận tay bạn.
            </h1>

            <p className="text-base sm:text-lg text-[#5C564E] leading-relaxed max-w-xl">
              Từ búp trà Ô Long Bảo Lộc, hạt cà phê Arabica Cầu Đất đến trái cây chín cây miền
              nhiệt đới — mọi thức uống tại <strong>SƯƠNG</strong> đều được tùy chỉnh theo đúng gu
              đường, đá và topping riêng của bạn.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#thuc-don"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#1E352F] text-[#FAF7F2] font-semibold text-sm hover:bg-[#2C4A42] transition-all shadow-md hover:shadow-lg"
              >
                <span>Đặt nước ngay</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#combo-uu-dai"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white border border-[#DDD3C3] text-[#1E352F] font-semibold text-sm hover:border-[#1E352F] hover:bg-[#F2ECE1]/60 transition-all"
              >
                <span>Xem Combo tiết kiệm</span>
              </a>
            </div>

            {/* Trust Stats Row */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E6DDD0]">
              <div>
                <div className="flex items-center gap-1.5 text-[#1E352F] font-bold text-lg sm:text-xl">
                  <Clock className="w-4.5 h-4.5 text-[#C26D3D]" />
                  <span>25 phút</span>
                </div>
                <p className="text-xs text-[#686259] mt-0.5">Giao lạnh giữ nguyên đá</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[#1E352F] font-bold text-lg sm:text-xl">
                  <Leaf className="w-4.5 h-4.5 text-[#4E7A65]" />
                  <span>100% tươi</span>
                </div>
                <p className="text-xs text-[#686259] mt-0.5">Không siro công nghiệp</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[#1E352F] font-bold text-lg sm:text-xl">
                  <Star className="w-4.5 h-4.5 text-[#D99B43] fill-[#D99B43]" />
                  <span>4.9 / 5</span>
                </div>
                <p className="text-xs text-[#686259] mt-0.5">3.800+ đánh giá hài lòng</p>
              </div>
            </div>
          </div>

          {/* Right Editorial Photography Showcase */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl border border-[#E6DDD0] bg-[#EFE8DC] aspect-[4/3.6]">
              <img
                src="/images/hero-drinks.jpg"
                alt="Bộ sưu tập đồ uống thủ công SƯƠNG"
                className="w-full h-full object-cover object-center hover:scale-[1.02] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E352F]/50 via-transparent to-transparent" />

              {/* Bottom floating spotlight card */}
              <button
                type="button"
                onClick={() => onSelectFeaturedDrink(featuredDrink)}
                className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-6 bg-[#FAF7F2]/95 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 border border-white/60 shadow-lg flex items-center gap-3.5 text-left group hover:bg-white transition-colors cursor-pointer"
              >
                <img
                  src={featuredDrink.image}
                  alt={featuredDrink.name}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover shrink-0 border border-[#E6DDD0]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-[#C26D3D]/15 text-[#C26D3D]">
                      Best Seller tuần này
                    </span>
                    <span className="text-xs font-semibold text-[#1E352F] flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-[#D99B43] text-[#D99B43]" />
                      {featuredDrink.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="font-semibold text-[#1E352F] text-sm sm:text-base truncate mt-0.5">
                    {featuredDrink.name}
                  </p>
                  <p className="text-xs text-[#686259] truncate">
                    Đánh tay từ Matcha Uji vụ xuân &amp; kem phô mai mặn
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-[#1E352F] text-sm sm:text-base">
                    {formatVND(featuredDrink.price)}
                  </div>
                  <span className="text-xs font-semibold text-[#C26D3D] group-hover:underline">
                    Tùy chọn →
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
