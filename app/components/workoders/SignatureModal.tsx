"use client";

import React, { useRef, useState } from "react";
import SignatureCanvas from "react-signature-canvas";
import { useToast } from "../ui/form/lib/ToastProvider";
import { CertificateSignatory } from "./libs/types";
import { Modal } from "../ui/views";
import { Button } from "../ui";


interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  signatory: CertificateSignatory | null;
  /**
   * onSave receives the updated signatory object (with signatureImage, approved, signedAt).
   * The parent (ApprovalWorkflow) will handle persisting to API/optimistic updates.
   */
  onSave: (updated: CertificateSignatory, rawSignatureDataUrl: string) => void;
}

/**
 * SignatureModal
 * - Capture signature using react-signature-canvas
 * - Provide base64 PNG on save to parent via onSave(updatedSignatory, signatureDataUrl)
 */
export const SignatureModal: React.FC<SignatureModalProps> = ({
  isOpen,
  onClose,
  signatory,
  onSave,
}) => {
  const sigRef = useRef<SignatureCanvas | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const { push } = useToast();

  if (!signatory) return null;

  const handleClear = () => {
    sigRef.current?.clear();
    setIsDrawing(false);
  };

  const handleSave = () => {
    if (!sigRef.current) {
      push?.({ type: "error", message: "No signature captured" });
      return;
    }

    // get base64 data url
    const imageData = sigRef.current.toDataURL("image/png");
    if (!imageData) {
      push?.({ type: "error", message: "Unable to capture signature" });
      return;
    }

    const updatedSignatory: CertificateSignatory = {
      ...signatory,
      approved: true,
      signedAt: new Date().toISOString(),
      signatureImage: imageData,
    };

    // send the raw image as second param so parent can persist it
    onSave(updatedSignatory, imageData);

    // close modal (parent may still be processing)
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Sign as ${signatory.role || "Signatory"}`} size="md" showSave={false} showFooter={false}>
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
              width: 600,
              height: 220,
              className: "rounded-md bg-white shadow-inner w-full",
            }}
            onBegin={() => setIsDrawing(true)}
            onEnd={() => {
              // leave isDrawing true after a stroke so save is enabled
              setIsDrawing(true);
            }}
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
