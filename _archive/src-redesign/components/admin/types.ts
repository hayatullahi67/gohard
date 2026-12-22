export type AdminTab = 'Overview' | 'Products' | 'Orders';

export interface AdminTabItem {
    id: AdminTab;
    label: string;
}
