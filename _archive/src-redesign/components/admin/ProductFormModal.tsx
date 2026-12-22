import React, { useState } from 'react';
import { Image as ImageIcon, Plus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PRODUCT_CATEGORIES } from '@/config/site';
import type { Product } from '@/types';
import Modal, { ModalClose } from '@/components/ui/Modal';
import { controlClass, labelClass } from '@/components/ui/Field';

interface ProductFormModalProps {
    mode: 'add' | 'edit';
    product?: Product | null;
    onClose: () => void;
    onSaved: () => void;
}

const ProductFormModal: React.FC<ProductFormModalProps> = ({ mode, product, onClose, onSaved }) => {
    const isEdit = mode === 'edit';

    const [newName, setNewName] = useState(isEdit ? product?.name || '' : '');
    const [newCategory, setNewCategory] = useState(isEdit ? product?.category || 'Tops' : 'Tops');
    const [newPrice, setNewPrice] = useState(isEdit ? product?.price?.toString() || '' : '');
    const [newCompareAtPrice, setNewCompareAtPrice] = useState(
        isEdit ? product?.compare_at_price?.toString() || '' : '',
    );
    const [newStock, setNewStock] = useState(isEdit ? product?.stock_quantity?.toString() || '0' : '');
    const [newImageUrl, setNewImageUrl] = useState(isEdit ? product?.image_url || product?.image || '' : '');
    const [imagePreview, setImagePreview] = useState<string | null>(isEdit ? product?.image_url || product?.image || '' : null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setSelectedFileName(file.name);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const uploadSelectedFile = async () => {
        if (!selectedFile) return undefined;
        const fileExt = selectedFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage.from('product-images').upload(filePath, selectedFile);
        if (uploadError) throw uploadError;

        const {
            data: { publicUrl },
        } = supabase.storage.from('product-images').getPublicUrl(filePath);

        return publicUrl;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isEdit && !newName) {
            alert('Product name and image are required');
            return;
        }
        if (!isEdit && !selectedFile && !newImageUrl) {
            alert('Product name and image are required');
            return;
        }
        if (isEdit && !newName) {
            alert('Product name is required');
            return;
        }

        try {
            setIsSubmitting(true);

            let finalImageUrl = newImageUrl;
            if (selectedFile) {
                const uploaded = await uploadSelectedFile();
                if (uploaded) finalImageUrl = uploaded;
            }

            const payload = {
                name: newName,
                category: newCategory,
                price: parseFloat(newPrice) || 0,
                compare_at_price: newCompareAtPrice ? parseFloat(newCompareAtPrice) : null,
                image_url: finalImageUrl || (isEdit ? product?.image_url || product?.image : finalImageUrl),
                stock_quantity: parseInt(newStock) || 0,
            };

            if (isEdit) {
                if (!product) return;
                const { error: updateError } = await supabase.from('products').update(payload).eq('id', product.id);
                if (updateError) throw updateError;
                alert('Product updated successfully!');
            } else {
                const { error: insertError } = await supabase.from('products').insert([payload]);
                if (insertError) throw insertError;
                alert('Product dropped successfully!');
            }

            onSaved();
            onClose();
        } catch (error: any) {
            console.error(isEdit ? 'Error updating product:' : 'Error adding product:', error);
            alert(`Error: ${error.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const fieldClass = `${controlClass} text-xs font-semibold uppercase tracking-[0.04em]`;

    return (
        <Modal open onClose={onClose} widthClass="max-w-4xl" closeLabel="Close product form">
            <div className="flex max-h-[92vh] flex-col overflow-hidden border border-ink/10 bg-paper text-ink shadow-2xl md:flex-row">
                {/* Preview side */}
                <div className="flex shrink-0 flex-col justify-between bg-bone p-6 md:w-[38%] md:p-8">
                    <div className="relative aspect-square w-full overflow-hidden border border-ink/10 bg-bone-deep">
                        {imagePreview ? (
                            <img src={imagePreview} alt="Product preview" className="product-blend h-full w-full object-cover" />
                        ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink/30">
                                <ImageIcon className="h-9 w-9" strokeWidth={1.25} />
                                <p className="font-mono text-[9px] uppercase tracking-[0.22em]">No Asset Loaded</p>
                            </div>
                        )}
                        {imagePreview && (
                            <button
                                type="button"
                                onClick={() => {
                                    setImagePreview(null);
                                    setSelectedFileName(null);
                                    setSelectedFile(null);
                                    setNewImageUrl('');
                                }}
                                aria-label="Clear image"
                                className="absolute right-2 top-2 bg-ink px-2 py-1 font-mono text-[8px] uppercase tracking-[0.2em] text-paper"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    <div className="mt-6">
                        <p className="eyebrow text-gold-deep">{isEdit ? 'Live Drop Update' : 'New Release'}</p>
                        <p className="mt-2 truncate font-display text-2xl uppercase leading-none tracking-wide">
                            {newName || 'Unnamed Drop'}
                        </p>
                        <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-clay">
                            {isEdit && product ? `ID: ${product.id?.toString().substring(0, 8)}` : selectedFileName || 'Awaiting asset'}
                        </p>
                    </div>
                </div>

                {/* Form side */}
                <div className="relative flex-1 overflow-y-auto p-6 md:p-8">
                    <ModalClose
                        onClick={onClose}
                        label="Close product form"
                        className="absolute right-4 top-4 border-ink/15 text-ink/50 hover:border-ink hover:text-ink"
                    />

                    <div className="mb-7 pr-12">
                        <h2 className="font-display text-3xl uppercase leading-none tracking-wide md:text-4xl">
                            {isEdit ? 'Edit Drop Specs' : 'Initialize New Drop'}
                        </h2>
                        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-clay">
                            {isEdit ? 'Adjust technical details for release.' : 'Enter technical specs for release.'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label htmlFor="product-name" className={labelClass}>
                                Product Name
                            </label>
                            <input
                                id="product-name"
                                type="text"
                                required
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                className={fieldClass}
                                placeholder="e.g. Republic Heavyweight Hoodie"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label htmlFor="product-category" className={labelClass}>
                                    Category
                                </label>
                                <select
                                    id="product-category"
                                    value={newCategory}
                                    onChange={(e) => setNewCategory(e.target.value)}
                                    className={`${fieldClass} appearance-none`}
                                >
                                    {PRODUCT_CATEGORIES.map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="product-stock" className={labelClass}>
                                    {isEdit ? 'Inventory Supply' : 'Initial Stock'}
                                </label>
                                <input
                                    id="product-stock"
                                    type="number"
                                    value={newStock}
                                    onChange={(e) => setNewStock(e.target.value)}
                                    className={fieldClass}
                                    placeholder="100"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label htmlFor="product-price" className={labelClass}>
                                    Active Price (₦)
                                </label>
                                <input
                                    id="product-price"
                                    type="number"
                                    required
                                    value={newPrice}
                                    onChange={(e) => setNewPrice(e.target.value)}
                                    className={fieldClass}
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="product-compare" className={labelClass}>
                                    Compare-at Price (₦) - Optional
                                </label>
                                <input
                                    id="product-compare"
                                    type="number"
                                    value={newCompareAtPrice}
                                    onChange={(e) => setNewCompareAtPrice(e.target.value)}
                                    className={fieldClass}
                                    placeholder="e.g. 10000"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="product-image-upload" className={labelClass}>
                                Product Image Assets
                            </label>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <input
                                    type="file"
                                    id="product-image-upload"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                                <label
                                    htmlFor="product-image-upload"
                                    className="flex cursor-pointer items-center justify-between border border-dashed border-ink/25 px-3.5 py-3 transition-colors hover:border-ink"
                                >
                                    <span className="max-w-[150px] truncate font-mono text-[9px] uppercase tracking-[0.18em] text-ink/60">
                                        {selectedFileName || (isEdit ? 'Upload New' : 'Upload Asset')}
                                    </span>
                                    <Plus className="h-3.5 w-3.5 text-ink/50" />
                                </label>
                                <input
                                    type="text"
                                    value={newImageUrl}
                                    onChange={(e) => {
                                        setNewImageUrl(e.target.value);
                                        if (e.target.value) setImagePreview(e.target.value);
                                    }}
                                    aria-label="Image URL"
                                    className={fieldClass}
                                    placeholder="or paste url"
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex w-full items-center justify-center bg-ink py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-paper transition-colors duration-300 hover:bg-gold hover:text-ink disabled:opacity-50"
                            >
                                {isSubmitting
                                    ? isEdit
                                        ? 'Updating Core Logic...'
                                        : 'Processing Drop...'
                                    : isEdit
                                      ? 'Synchronize Drop'
                                      : 'Confirm Drop'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Modal>
    );
};

export default ProductFormModal;
