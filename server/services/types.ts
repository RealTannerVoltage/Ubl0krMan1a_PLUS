export type ProxySummary = {
  id: number;
  slug: string;
  name: string;
  acknowledgedTeam: string | null;
  classicServerCount: number | null;
  isNew: boolean;
  serverCount: number;
};

export type ProxyServer = {
  id: number;
  url: string;
};

export type ProxyDetail = ProxySummary & {
  servers: ProxyServer[];
};

export type Game = {
  id: number;
  slug: string;
  name: string;
  description: string;
  url: string | null;
  source: string;
};
