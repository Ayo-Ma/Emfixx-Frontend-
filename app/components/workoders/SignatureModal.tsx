"use client";

import React, { useRef, useState } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button } from "@/components/ui/button";
import { Modal } from "@/app/components/common/Modal";
import { CertificateSignatory } from "@/app/components/workorders/types";

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  signatory: CertificateSignatory | null;
  onSave: (updated: CertificateSignatory) => void;
}

export const SignatureModal: React.FC<SignatureModalProps> = ({
  isOpen,
  onClose,
  signatory,
  onSave,
}) => {
  const sigRef = useRef<SignatureCanvas | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  if (!signatory) return null;

  const handleClear = () => {
    sigRef.current?.clear();
  };

  const handleSave = () => {
    if (!sigRef.current) return;
    const imageData = sigRef.current.toDataURL("image/png");
    const updatedSignatory: CertificateSignatory = {
      ...signatory,
      approved: true,
      signedAt: new Date().toISOString(),
      signatureImage: imageData, // NEW field for PNG
    };
    onSave(updatedSignatory);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="flex flex-col gap-4 p-4">
        <h2 className="text-lg font-semibold text-center text-gray-800">
          Sign as {signatory.role || "Signatory"}
        </h2>
        <p className="text-sm text-center text-gray-500">{signatory.name}</p>

        <div className="p-2 border border-gray-300 rounded-lg bg-gray-50">
          <SignatureCanvas
            ref={sigRef}
            penColor="black"
            canvasProps={{
              width: 400,
              height: 200,
              className: "rounded-md bg-white shadow-inner w-full",
            }}
            onBegin={() => setIsDrawing(true)}
            onEnd={() => setIsDrawing(false)}
          />
        </div>

        <div className="flex justify-between mt-2">
          <Button variant="outline" onClick={handleClear}>
            Clear
          </Button>
          <Button onClick={handleSave} disabled={!isDrawing}>
            Save Signature
          </Button>
        </div>
      </div>
    </Modal>
  );
};
export default SignatureModal;