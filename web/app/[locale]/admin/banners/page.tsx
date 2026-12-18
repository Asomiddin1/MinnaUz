'use client';

import * as React from 'react';
import {
  Megaphone,
  Plus,
  Trash2,
  Pencil,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  X,
  Upload,
  Sparkles,
  ExternalLink,
  Bell,
  Crown,
  Loader2,
} from 'lucide-react';
import {
  api,
  getMediaUrl,
  type BannerItem,
  type CreateBannerDto,
  type BannerActionType,
  type BannerAudience,
  type NotificationItem,
} from '@/lib/api';

const DEFAULT_BANNER_IMAGE = '/new-default-banner.jpg';

const EMPTY_FORM: CreateBannerDto = {
  title: '',
  desc: '',
  tag: 'Yangilik',
  tagIcon: 'Sparkles',
  image: DEFAULT_BANNER_IMAGE,
  btnText: 'Batafsil',
  btnUrl: '/dashboard',
  btnIcon: 'ArrowRight',
  actionType: 'LINK',
  notificationId: '',
  isActive: true,
  isDismissible: true,
  targetAudience: 'ALL',
};

export default function AdminBannersPage() {
  const [banners, setBanners] = React.useState<BannerItem[]>([]);
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingBanner, setEditingBanner] = React.useState<BannerItem | null>(null);
  const [formData, setFormData] = React.useState<CreateBannerDto>(EMPTY_FORM);
  const [submitting, setSubmitting] = React.useState(false);
  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [reordering, setReordering] = React.useState(false);

  const loadData = React.useCallback(async () => {
    try {
      setError(null);
      const [bannerList, notifList] = await Promise.all([
        api.getAllBannersAdmin(),
        api.getAllNotificationsAdmin().catch(() => []),
      ]);
      setBanners(bannerList || []);
      setNotifications(notifList || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Bannerlarni yuklashda xatolik');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    Promise.all([
      api.getAllBannersAdmin(),
      api.getAllNotificationsAdmin().catch(() => []),
    ])
      .then(([bannerList, notifList]) => {
        if (!active) return;
        setBanners(bannerList || []);
        setNotifications(notifList || []);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Bannerlarni yuklashda xatolik');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    void loadData();
  };

  const openCreateModal = () => {
    setEditingBanner(null);
    setFormData(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (banner: BannerItem) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      desc: banner.desc,
      tag: banner.tag || 'Yangilik',
      tagIcon: banner.tagIcon || 'Sparkles',
      image: banner.image || DEFAULT_BANNER_IMAGE,
      btnText: banner.btnText || 'Batafsil',
      btnUrl: banner.btnUrl || '',
      btnIcon: banner.btnIcon || 'ArrowRight',
      actionType: banner.actionType || 'LINK',
      notificationId: banner.notificationId || '',
      isActive: banner.isActive,
      isDismissible: banner.isDismissible,
      targetAudience: banner.targetAudience || 'ALL',
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await api.uploadImage(file);
      if (res?.url) {
        setFormData((prev) => ({ ...prev, image: res.url }));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Rasm yuklashda xatolik');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.desc.trim()) return;

    setSubmitting(true);
    setError(null);
    try {
      const payload: CreateBannerDto = {
        ...formData,
        title: formData.title.trim(),
        desc: formData.desc.trim(),
        image: formData.image?.trim() || DEFAULT_BANNER_IMAGE,
        btnUrl: formData.actionType === 'LINK' ? formData.btnUrl?.trim() || undefined : undefined,
        notificationId:
          formData.actionType === 'NOTIFICATION_DETAIL'
            ? formData.notificationId?.trim() || undefined
            : undefined,
      };

      if (editingBanner) {
        await api.updateBanner(editingBanner.id, payload);
      } else {
        await api.createBanner(payload);
      }
      setModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Bannerni saqlashda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (banner: BannerItem) => {
    try {
      await api.toggleBannerActive(banner.id);
      setBanners((prev) =>
        prev.map((item) =>
          item.id === banner.id ? { ...item, isActive: !item.isActive } : item,
        ),
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Banner holatini oʻzgartirishda xatolik');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Haqiqatan ham bu bannerni oʻchirmoqchimisiz?')) return;
    try {
      await api.deleteBanner(id);
      setBanners((prev) => prev.filter((item) => item.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Bannerni oʻchirishda xatolik');
    }
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= banners.length || reordering) return;

    const reordered = [...banners];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setBanners(reordered);

    setReordering(true);
    try {
      await api.reorderBanners(reordered.map((b) => b.id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Tartibni saqlashda xatolik');
      await loadData();
    } finally {
      setReordering(false);
    }
  };

  const actionLabel = (type: BannerActionType) => {
    if (type === 'PLAN_MODAL') return 'Pro / Tarif oynasi';
    if (type === 'NOTIFICATION_DETAIL') return 'Xabarnoma modal';
    return 'Havola (URL)';
  };

  const audienceLabel = (aud: BannerAudience) => {
    if (aud === 'TEACHER') return 'Ustozlar';
    if (aud === 'USER') return 'Oʻquvchilar';
    return 'Barchaga';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0071e3]/10 px-3 py-1 text-[12px] font-semibold text-[#0071e3]">
              <Megaphone className="h-3.5 w-3.5" />
              <span>Admin Panel</span>
            </span>
            <span className="text-[13px] text-muted-foreground">
              Jami: {banners.length} ta banner
            </span>
          </div>
          <h1 className="headline text-[28px] sm:text-[32px] font-bold text-foreground mt-1">
            Bannerlar Boshqaruvi
          </h1>
          <p className="text-[14px] text-muted-foreground mt-0.5">
            Oʻquvchi dashboardida koʻrinadigan eʼlon, aksiya va video yoʻriqnoma bannerlarini boshqaring.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-[13px] font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Yangilash</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0071e3] px-5 py-2.5 text-[13px] font-semibold text-white hover:brightness-110 active:scale-[0.98] transition-all shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Yangi Banner</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive">
          {error}
        </div>
      )}

      {/* Banners List */}
      <div className="space-y-4">
        {loading ? (
          <div className="rounded-[24px] border border-border bg-card p-12 text-center text-muted-foreground text-[14px]">
            Bannerlar yuklanmoqda...
          </div>
        ) : banners.length === 0 ? (
          <div className="rounded-[24px] border border-border bg-card p-12 text-center space-y-3">
            <Megaphone className="h-10 w-10 text-muted-foreground/50 mx-auto" />
            <h3 className="text-[17px] font-semibold text-foreground">Hozircha bannerlar yoʻq</h3>
            <p className="text-[13px] text-muted-foreground max-w-sm mx-auto">
              Dashboard tepasida koʻrinadigan aksiya, yangilik yoki eʼlon bannerini qoʻshing.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0071e3] px-5 py-2 text-[13px] font-semibold text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Banner yaratish</span>
            </button>
          </div>
        ) : (
          banners.map((banner, idx) => (
            <div
              key={banner.id}
              className={`rounded-[24px] border transition-all p-5 sm:p-6 bg-card flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-xs ${
                banner.isActive ? 'border-border' : 'border-border/50 opacity-70'
              }`}
            >
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-2xl border border-border bg-secondary">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getMediaUrl(banner.image) || DEFAULT_BANNER_IMAGE}
                    alt={banner.title}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_BANNER_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#FF5A1F]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF5A1F] inline-flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      {banner.tag || 'Yangilik'}
                    </span>

                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                      {audienceLabel(banner.targetAudience)}
                    </span>

                    <span className="rounded-full bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-purple-600 dark:text-purple-400 inline-flex items-center gap-1">
                      {banner.actionType === 'PLAN_MODAL' ? (
                        <Crown className="h-3 w-3" />
                      ) : banner.actionType === 'NOTIFICATION_DETAIL' ? (
                        <Bell className="h-3 w-3" />
                      ) : (
                        <ExternalLink className="h-3 w-3" />
                      )}
                      {actionLabel(banner.actionType)}
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        banner.isActive
                          ? 'bg-emerald-500/10 text-emerald-600'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {banner.isActive ? 'Faol' : 'Nofaol'}
                    </span>

                    {banner.isDismissible && (
                      <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-muted-foreground">
                        Yopiladigan
                      </span>
                    )}
                  </div>

                  <h3 className="text-[17px] font-bold text-foreground leading-snug truncate">
                    {banner.title}
                  </h3>
                  <p className="text-[13px] text-muted-foreground line-clamp-2">
                    {banner.desc}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[12px] text-muted-foreground">
                    <span>Tugma: <strong className="text-foreground">{banner.btnText}</strong></span>
                    {banner.btnUrl && banner.actionType === 'LINK' && (
                      <span className="truncate max-w-[260px]">URL: {banner.btnUrl}</span>
                    )}
                    <span>Tartib: #{idx + 1}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-border">
                <button
                  type="button"
                  disabled={idx === 0 || reordering}
                  onClick={() => handleMove(idx, 'up')}
                  title="Yuqoriga"
                  className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-secondary/50 text-foreground hover:bg-secondary disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === banners.length - 1 || reordering}
                  onClick={() => handleMove(idx, 'down')}
                  title="Pastga"
                  className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-secondary/50 text-foreground hover:bg-secondary disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(banner)}
                  title={banner.isActive ? 'Oʻchirish (Nofaol)' : 'Faollashtirish'}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-secondary/50 text-foreground hover:bg-secondary cursor-pointer"
                >
                  {banner.isActive ? <Eye className="h-4 w-4 text-emerald-500" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(banner)}
                  title="Tahrirlash"
                  className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-secondary/50 text-foreground hover:bg-secondary cursor-pointer"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(banner.id)}
                  title="Oʻchirish"
                  className="grid h-9 w-9 place-items-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-2xl overflow-hidden rounded-[32px] border border-border bg-card shadow-2xl flex flex-col max-h-[90vh]">
            <div className="border-b border-border px-6 py-4 sm:px-8 flex items-center justify-between bg-secondary/30">
              <div>
                <h3 className="headline text-[20px] font-bold text-foreground">
                  {editingBanner ? 'Bannerni Tahrirlash' : 'Yangi Banner Yaratish'}
                </h3>
                <p className="text-[12px] text-muted-foreground">
                  Dashboard tepasida koʻrinadigan eʼlon va harakat sozlamalari.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-6 sm:px-8 space-y-4 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                    Sarlavha *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="MinnaUz Pro chegirmasi"
                    className="w-full rounded-2xl border border-border bg-secondary/30 px-4 py-2.5 text-[14px] text-foreground outline-none focus:border-[#0071e3] focus:bg-card"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                    Teg (Badge)
                  </label>
                  <input
                    type="text"
                    value={formData.tag || ''}
                    onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                    placeholder="Yangilik / Aksiya"
                    className="w-full rounded-2xl border border-border bg-secondary/30 px-4 py-2.5 text-[14px] text-foreground outline-none focus:border-[#0071e3] focus:bg-card"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                  Tavsif *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.desc}
                  onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                  placeholder="Yangi imkoniyatlar va darslar haqida qisqa matn..."
                  className="w-full rounded-2xl border border-border bg-secondary/30 px-4 py-2.5 text-[14px] text-foreground outline-none focus:border-[#0071e3] focus:bg-card resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                    Auditoriya
                  </label>
                  <select
                    value={formData.targetAudience}
                    onChange={(e) =>
                      setFormData({ ...formData, targetAudience: e.target.value as BannerAudience })
                    }
                    className="w-full rounded-2xl border border-border bg-secondary/30 px-4 py-2.5 text-[14px] text-foreground outline-none focus:border-[#0071e3] focus:bg-card"
                  >
                    <option value="ALL">Barchaga</option>
                    <option value="USER">Faqat oʻquvchilarga</option>
                    <option value="TEACHER">Faqat ustozlarga</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                    Harakat turi
                  </label>
                  <select
                    value={formData.actionType}
                    onChange={(e) =>
                      setFormData({ ...formData, actionType: e.target.value as BannerActionType })
                    }
                    className="w-full rounded-2xl border border-border bg-secondary/30 px-4 py-2.5 text-[14px] text-foreground outline-none focus:border-[#0071e3] focus:bg-card"
                  >
                    <option value="LINK">Havola (URL ga oʻtish)</option>
                    <option value="PLAN_MODAL">Pro / Tariflar sahifasi</option>
                    <option value="NOTIFICATION_DETAIL">Xabarnoma oynasini ochish</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                    Tugma matni
                  </label>
                  <input
                    type="text"
                    value={formData.btnText || ''}
                    onChange={(e) => setFormData({ ...formData, btnText: e.target.value })}
                    placeholder="Batafsil"
                    className="w-full rounded-2xl border border-border bg-secondary/30 px-4 py-2.5 text-[14px] text-foreground outline-none focus:border-[#0071e3] focus:bg-card"
                  />
                </div>

                {formData.actionType === 'LINK' && (
                  <div>
                    <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                      Tugma havolasi (URL)
                    </label>
                    <input
                      type="text"
                      value={formData.btnUrl || ''}
                      onChange={(e) => setFormData({ ...formData, btnUrl: e.target.value })}
                      placeholder="/dashboard?tab=games yoki https://..."
                      className="w-full rounded-2xl border border-border bg-secondary/30 px-4 py-2.5 text-[14px] text-foreground outline-none focus:border-[#0071e3] focus:bg-card"
                    />
                  </div>
                )}

                {formData.actionType === 'NOTIFICATION_DETAIL' && (
                  <div>
                    <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                      Bogʻlangan Xabarnoma
                    </label>
                    <select
                      value={formData.notificationId || ''}
                      onChange={(e) => setFormData({ ...formData, notificationId: e.target.value })}
                      className="w-full rounded-2xl border border-border bg-secondary/30 px-4 py-2.5 text-[14px] text-foreground outline-none focus:border-[#0071e3] focus:bg-card"
                    >
                      <option value="">Xabarnomani tanlang...</option>
                      {notifications.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-foreground mb-1.5">
                  Banner rasmi (URL yoki yuklash)
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={formData.image || ''}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="/new-default-banner.jpg"
                    className="flex-1 rounded-2xl border border-border bg-secondary/30 px-4 py-2.5 text-[14px] text-foreground outline-none focus:border-[#0071e3] focus:bg-card"
                  />
                  <label className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-secondary px-4 py-2.5 text-[13px] font-semibold text-foreground hover:bg-secondary/80 cursor-pointer shrink-0">
                    {uploadingImage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    <span>Rasm yuklash</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-[13px] font-medium text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(formData.isActive)}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="h-4 w-4 rounded border-border accent-[#0071e3]"
                  />
                  <span>Faol (Dashboardda koʻrinsin)</span>
                </label>

                <label className="inline-flex items-center gap-2 text-[13px] font-medium text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(formData.isDismissible)}
                    onChange={(e) => setFormData({ ...formData, isDismissible: e.target.checked })}
                    className="h-4 w-4 rounded border-border accent-[#0071e3]"
                  />
                  <span>Foydalanuvchi yopa olsin</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-border bg-secondary px-5 py-2.5 text-[13px] font-semibold text-foreground hover:bg-secondary/80 cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0071e3] px-6 py-2.5 text-[13px] font-semibold text-white hover:brightness-110 disabled:opacity-50 cursor-pointer"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{editingBanner ? 'Saqlash' : 'Yaratish'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
