export interface State {
  id: number;
  stateName: string;
  stateCode: string;
  isUnionTerritory: boolean;
  isActive: boolean;
}

export interface District {
  id: number;
  districtName: string;
  districtCode: string;
  state: State;
  isActive: boolean;
}

export interface Commissionary {
  id: number;
  commissionaryName: string;
  state: State;
}

// Interface for warehouse type
export interface WarehouseType {
  label: string;
  value: string;
}

// Dropdown options
// export const WAREHOUSE_TYPES: WarehouseType[] = [
//   { label: 'Central Warehouse', value: 'central' },
//   { label: 'State Warehouse', value: 'state' },
//   { label: 'District Warehouse', value: 'district' },
//   { label: 'Block/Taluk Warehouse', value: 'block' },
//   { label: 'Fair Price Shop Godown', value: 'fair_price_shop' },
//   { label: 'Cold Storage Warehouse', value: 'cold_storage' },
//   { label: 'Private Hired Warehouse', value: 'private_hired' },
//   { label: 'Transit / Buffer Warehouse', value: 'transit' },
//   { label: 'Special Commodity Warehouse', value: 'special_commodity' },
//   { label: 'Open Storage (CAP)', value: 'open_storage' },
// ];
export const WAREHOUSE_TYPES: WarehouseType[] = [
  { label: 'Distribution Warehouse', value: 'distribution' },
  { label: 'Storage Warehouse', value: 'storage' },
  { label: 'Fulfillment Warehouse', value: 'fulfillment' },
];
