import { Award, CheckCircle2, Clock, Coffee, Droplets, Leaf, MapPin, Phone, Star } from 'lucide-react';
import { CUSTOMER_REVIEWS } from '../data/catalog';
import { useStore } from '../context/StoreContext';

interface StoryAndStoresProps {
  onSelectPickupBranch: (branchId: string) => void;
}

export function StoryAndStores({ onSelectPickupBranch }: StoryAndStoresProps) {
  const { branches, selectedBranchId } = useStore();

  const pillars = [
    {
      icon: Leaf,
      title: 'Trà Bảo Lộc hái sớm',
      desc: 'Búp trà Ô Long & hồng trà thu hoạch lúc sương mai, ủ lạnh 12 giờ giữ trọn hậu vị ngọt thanh.',
    },
    {
      icon: Coffee,
      title: 'Rang mộc Cầu Đất',
      desc: 'Arabica độ cao 1.500m kết hợp Robusta rang vừa mỗi tuần, không tẩm bơ hay hương liệu nhân tạo.',
    },
    {
      icon: Droplets,
      title: 'Trái cây ép lạnh tươi',
      desc: 'Trái cây chín cây chọn lọc mỗi sáng, ép chậm thủy lực giữ trọn hương thơm và vitamin tự nhiên.',
    },
    {
      icon: Award,
      title: 'Đóng gói chống đổ 2 lớp',
      desc: 'Ly ép màng nhiệt kín khí kết hợp túi giữ lạnh chuyên dụng, giữ nguyên tầng kem và đá khi giao.',
    },
  ];

  return (
    <>
      {/* Brand Story & Craftsmanship */}
      <section id="cau-chuyen" className="py-18 lg:py-24 bg-[#FAF7F2] scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="relative rounded-[2rem] overflow-hidden border border-[#E6DDD0] shadow-xl aspect-[4/4.6] bg-[#EAE1D3]">
                <img
                  src="/images/story-craft.jpg"
                  alt="Nghệ nhân pha chế trà thủ công tại SƯƠNG"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-5 left-5 right-5 bg-[#FAF7F2]/94 backdrop-blur-md rounded-2xl p-4 border border-white/60">
                  <p className="font-editorial italic text-base text-[#1E352F]">
                    “Một ly nước ngon không chỉ giải khát — mà là 15 phút dịu dàng giữa nhịp sống
                    vội vã.”
                  </p>
                  <p className="text-xs font-semibold text-[#C26D3D] mt-1.5">
                    — Đội ngũ sáng lập Xưởng Pha Chế SƯƠNG
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C26D3D]">
                  Triết lý nguyên bản
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E352F] mt-2 leading-tight">
                  Chậm rãi trong từng công đoạn ủ, nhanh gọn khi trao đến tay bạn.
                </h2>
                <p className="text-[#5C564E] mt-4 leading-relaxed">
                  Tại <strong>SƯƠNG</strong>, chúng tôi tin rằng hương vị chân thật nhất đến từ
                  nguồn nông sản Việt Nam tử tế kết hợp kỹ thuật pha chế chuẩn xác. Trân châu đường
                  đen được nấu mới mỗi 2 giờ, kem muối biển đánh mịn từng mẻ nhỏ để mỗi ly nước luôn
                  đạt độ cân bằng hoàn hảo.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {pillars.map((p) => {
                  const Icon = p.icon;
                  return (
                    <div
                      key={p.title}
                      className="p-5 rounded-2xl bg-white border border-[#EAE1D3] hover:border-[#C26D3D]/50 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#F2ECE1] text-[#1E352F] flex items-center justify-center mb-3">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-semibold text-[#1E352F] text-base">{p.title}</h3>
                      <p className="text-sm text-[#686259] mt-1.5 leading-relaxed">{p.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="py-16 bg-[#1E352F] text-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F3CFA0]">
              Khách hàng yêu thích SƯƠNG
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold mt-2">
              Hơn 3.800 đánh giá 5 sao mỗi tháng
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CUSTOMER_REVIEWS.map((rev) => (
              <div
                key={rev.id}
                className="bg-white/7 border border-white/12 rounded-3xl p-6 flex flex-col justify-between backdrop-blur-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-[#F3CFA0] text-[#F3CFA0]"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#C9D6D0]">{rev.date}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#F2ECE1]">“{rev.comment}”</p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10">
                  <span className="inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#C26D3D]/30 text-[#F3CFA0] mb-2">
                    Đã thưởng thức: {rev.drinkName}
                  </span>
                  <p className="font-semibold text-sm text-white">{rev.author}</p>
                  <p className="text-xs text-[#B5C6BE]">{rev.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Store Locations */}
      <section id="cua-hang" className="py-18 lg:py-24 bg-[#FAF7F2] scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C26D3D]">
                Hệ thống chi nhánh TP. Hồ Chí Minh
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1E352F] mt-2">
                Ghé quán ngồi chill hoặc đặt trước đến lấy
              </h2>
            </div>
            <p className="text-sm text-[#5C564E] max-w-md">
              Chọn chi nhánh gần bạn nhất để đặt trước không cần chờ đợi — nước sẵn sàng trong 12
              phút.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {branches.map((branch) => {
              const isSelected = selectedBranchId === branch.id;
              return (
                <div
                  key={branch.id}
                  className={`rounded-3xl p-6 border transition-all ${
                    isSelected
                      ? 'bg-white border-[#1E352F] shadow-md ring-1 ring-[#1E352F]/15'
                      : 'bg-white border-[#EAE1D3] hover:border-[#C26D3D]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C26D3D]">
                        <MapPin className="w-3.5 h-3.5" />
                        {branch.district} • Cách bạn ~{branch.distanceLabel}
                      </span>
                      <h3 className="font-editorial text-2xl font-semibold text-[#1E352F] mt-1">
                        {branch.name}
                      </h3>
                    </div>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDF5F0] text-[#1E352F] text-xs font-semibold shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D5A]" />
                        Đang chọn
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[#5C564E] mt-2.5">{branch.address}</p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#686259] mt-3">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#1E352F]" />
                      {branch.hours}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#1E352F]" />
                      {branch.phone}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-[#F2ECE1]">
                    <div className="flex flex-wrap gap-1.5">
                      {branch.features.map((feat) => (
                        <span
                          key={feat}
                          className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F2ECE1] text-[#4C4740]"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectPickupBranch(branch.id)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#1E352F] text-white'
                          : 'bg-[#F2ECE1] text-[#1E352F] hover:bg-[#1E352F] hover:text-white'
                      }`}
                    >
                      Đặt đến lấy tại đây
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
