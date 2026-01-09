// components/workorders/tabs/TabAssetLocation.tsx
import React from "react";
import { WorkOrderForm, AssetRef } from "../libs/types";

interface Props {
  data: WorkOrderForm;
  setData: React.Dispatch<React.SetStateAction<WorkOrderForm>>;
  readOnly?: boolean;
}

const TabAssetLocation: React.FC<Props> = ({ data, setData, readOnly }) => {
  return (
    <div>
      <div className="mb-3">
        <label className="block mb-1">Select Asset(s)</label>
        {/* <select
          className="w-full input"
          disabled={readOnly}
          value={data.assets?.[0]?.id ?? ""}
          onChange={(e) => {
            // placeholder: push an asset object shape; replace with real selection flow
            const newAsset: AssetRef = { id: Number(e.target.value), name: e.target.options[e.target.selectedIndex].text };
            setData({ ...data, assets: newAsset.id ? [...(data.assets || []), newAsset] : data.assets });
          }}
        >
          <option value="">Select Asset</option>
          <option value="AST-1">Gas Rack</option>
          <option value="AST-2">Compressor</option>
        </select> */}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block mb-1">Requested By</label>
          <input className="w-full input" disabled={readOnly} value={data.requestedBy} onChange={(e) => setData({ ...data, requestedBy: e.target.value })} />
        </div>
        <div>
          <label className="block mb-1">Requested Date</label>
          <input type="date" className="w-full input" disabled={readOnly} value={data.requestedDate?.slice(0,10) ?? ""} onChange={(e) => setData({ ...data, requestedDate: e.target.value })} />
        </div>
        <div>
          <label className="block mb-1">Location</label>
          <input className="w-full input" disabled={readOnly} value={data.location} onChange={(e) => setData({ ...data, location: e.target.value })} />
        </div>
      </div>
    </div>
  );
};

export default TabAssetLocation;
