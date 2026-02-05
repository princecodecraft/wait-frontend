import { Commissionary, District, State } from '@/types/warehouse.types';

const getTwoCharIdentifier = (name: string, code?: string): string => {
    if (code && code.trim().length > 0) return code.toUpperCase();

    if (!name) return 'XX';

    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
        const first = parts[0][0];
        const last = parts[parts.length - 1][0];
        return (first + last).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
};

export const generateWarehouseCode = (
    state: State | undefined,
    commissionary: Commissionary | undefined,
    district: District | undefined,
    warehouseType: string | undefined
): string => {
    if (!state || !district || !warehouseType) return '';

    const stateCode = getTwoCharIdentifier(state.stateName, state.stateCode);
    const commCode = commissionary
        ? getTwoCharIdentifier(commissionary.commissionaryName)
        : 'XX';
    const distCode = getTwoCharIdentifier(district.districtName);
    const typeCode = getTwoCharIdentifier(warehouseType);

    return `${stateCode}-${commCode}-${distCode}-${typeCode}-001`;
};
