'use client';

import * as React from 'react';
import {
  CheckCircle2,
  Laptop,
  LogOut,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { ConnectedAppsCard } from './connected-apps-card';
import type { DeviceSession } from '@/lib/api';

interface ProfileSecurityTabProps {
  devices: DeviceSession[];
  revokingId: string | null;
  onRevokeDevice: (deviceId: string) => void;
  onLogout: () => void;
}

export function ProfileSecurityTab({
  devices,
  revokingId,
  onRevokeDevice,
  onLogout,
}: ProfileSecurityTabProps) {
  return (
    <div className="space-y-6">
      {/* Active Devices */}
      <div className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/50">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-lg sm:text-xl font-bold text-foreground">
                Ulangan qurilmalar
              </h3>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-foreground">
                {devices.length} / 3
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Bitta akkauntda bir vaqtning oʻzida maksimal 3 ta qurilma faol boʻlishi mumkin.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {devices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/70 bg-secondary/10 p-8 text-center text-muted-foreground">
              <p className="text-xs sm:text-sm">
                Qurilmalar yuklanmoqda yoki mavjud emas...
              </p>
            </div>
          ) : (
            devices.map((device) => {
              const isPhone =
                device.os?.toLowerCase().includes('ios') ||
                device.os?.toLowerCase().includes('android');
              const Icon = isPhone ? Smartphone : Laptop;

              return (
                <div
                  key={device.deviceId}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5 transition-all ${
                    device.isCurrent
                      ? 'border-primary/40 bg-primary/5 shadow-xs'
                      : 'border-border/60 bg-secondary/20 hover:border-border hover:bg-secondary/30'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
                        device.isCurrent
                          ? 'bg-primary text-primary-foreground shadow-xs'
                          : 'bg-secondary text-foreground'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-foreground truncate">
                          {device.deviceName || 'Nomaʼlum qurilma'}
                        </p>
                        {device.isCurrent && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-500">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Joriy qurilma</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground truncate">
                        {device.browser} • {device.os} • IP: {device.ipAddress || '127.0.0.1'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t border-border/40 sm:border-0">
                    <span className="text-xs text-muted-foreground">
                      Faol: {new Date(device.lastActiveAt).toLocaleDateString()}
                    </span>

                    {!device.isCurrent && (
                      <button
                        type="button"
                        onClick={() => onRevokeDevice(device.deviceId)}
                        disabled={revokingId === device.deviceId}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive transition-all hover:bg-destructive hover:text-destructive-foreground active:scale-95 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Sessiyani yopish</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Connected AI Apps (MCP OAuth Grants) */}
      <ConnectedAppsCard />

      {/* Logout Card */}
      <div className="rounded-3xl border border-border/70 bg-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h4 className="text-sm font-bold text-foreground">Akkauntdan chiqish</h4>
          <p className="text-xs text-muted-foreground">
            Joriy qurilmadagi sessiyani yakunlaydi. Qayta kirish uchun emailingiz yetarli.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-destructive/10 border border-destructive/25 px-5 py-2.5 text-xs sm:text-sm font-semibold text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all cursor-pointer active:scale-95 shrink-0"
        >
          <LogOut className="h-4 w-4" />
          <span>Tizimdan chiqish</span>
        </button>
      </div>
    </div>
  );
}
