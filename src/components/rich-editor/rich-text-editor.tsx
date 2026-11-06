"use client";

import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  forwardRef,
  useCallback,
  useImperativeHandle,
} from "react";
import { createPortal } from "react-dom";
import {
  // Core system
  createEditorSystem,

  // Extensions
  boldExtension,
  italicExtension,
  underlineExtension,
  strikethroughExtension,
  linkExtension,
  horizontalRuleExtension,
  TableExtension,
  listExtension,
  historyExtension,
  imageExtension,
  blockFormatExtension,
  htmlExtension,
  MarkdownExtension,
  codeExtension,
  codeFormatExtension,
  HTMLEmbedExtension,
  commandPaletteExtension,
  floatingToolbarExtension,
  contextMenuExtension,
  DraggableBlockExtension,

  // Utilities
  ALL_MARKDOWN_TRANSFORMERS,

  // Types
  type ExtractCommands,
  type ExtractStateQueries,
  type BaseCommands,
  CommandPaletteItem,
  FloatingToolbarExtension,
  ContextMenuItem,
  CommandPaletteExtension,
} from "@lexkit/editor";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { $generateHtmlFromNodes } from "@lexical/html";

import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Undo,
  Redo,
  Image as ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Upload,
  Link as LinkIcon,
  Unlink,
  Minus,
  Code,
  Table as TableIcon,
  FileCode,
  Eye,
  Command as CommandIcon,
  Type,
  Quote,
  FileText,
  Hash,
  X,
  CloudUpload,
  Globe,
  ChevronDown,
  Indent,
  Outdent,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog as ShadcnDialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  commandsToCommandPaletteItems,
  registerKeyboardShortcuts,
} from "@/components/rich-editor/commands";
import { richTextEditorTheme } from "@/components/rich-editor/theme";
import { cn } from "cn";
import Image from "next/image";
import { useTranslation } from "@/context/i18n-context";

// Table Config Type
type TableConfig = {
  rows: number;
  columns: number;
  includeHeaders: boolean;
};

// Ref interface for parent control
export interface RichTextEditorRef {
  injectMarkdown: (content: string) => void;
  injectHTML: (content: string) => void;
  getMarkdown: () => string;
  getHTML: () => string;
}

export interface SelectionRect {
  x: number;
  y: number;
  width: number;
  height: number;
  top: number;
  left: number;
  bottom: number;
  right: number;
  positionFromRight?: boolean;
}

// Custom Shadcn-styled context menu renderer
function ShadcnContextMenuRenderer(props: {
  items: ContextMenuItem[];
  position: { x: number; y: number };
  onClose: () => void;
  className: string;
  style?: React.CSSProperties;
  itemClassName: string;
  itemStyle?: React.CSSProperties;
  disabledItemClassName: string;
  disabledItemStyle?: React.CSSProperties;
}) {
  const { items, position, onClose } = props;

  return createPortal(
    <div
      className={cn(
        "z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        props.className,
      )}
      style={{
        position: "fixed",
        left: position.x,
        top: position.y,
        zIndex: 9999,
        ...props.style,
      }}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((item: ContextMenuItem, index: number) => (
        <div
          key={index}
          className={cn(
            "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-hidden transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
            item.disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
            item.disabled ? props.disabledItemClassName : props.itemClassName,
          )}
          style={item.disabled ? props.disabledItemStyle : props.itemStyle}
          onClick={() => {
            if (!item.disabled && item.action) {
              item.action();
              onClose();
            }
          }}
        >
          {item.icon && <item.icon className="mr-2 h-4 w-4" />}
          {item.label}
        </div>
      ))}
    </div>,
    document.body,
  );
}

// Create custom Shadcn context menu extension
const shadcnContextMenuExtension = contextMenuExtension.configure({
  defaultRenderer: ShadcnContextMenuRenderer,
  preventDefault: true, // Explicitly prevent default browser context menu
  theme: {
    container:
      "lexkit-context-menu z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
    item: "relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-hidden transition-colors hover:bg-accent hover:text-accent-foreground",
    itemDisabled: "opacity-50 cursor-not-allowed pointer-events-none",
  },
});

// Create markdown extension instance for this template
const markdownExt = new MarkdownExtension().configure({
  customTransformers: ALL_MARKDOWN_TRANSFORMERS as never,
});

// Create table extension instance
const tableExt = new TableExtension().configure({
  enableContextMenu: true,
  contextMenuExtension: shadcnContextMenuExtension,
  markdownExtension: markdownExt,
});

// Proper React component so useTranslation() hook is available
function HTMLEmbedToggle({
  isPreview,
  onClick,
  style,
}: {
  isPreview: boolean;
  onClick: () => void;
  style?: React.CSSProperties;
}) {
  const { t } = useTranslation();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onClick}
      style={style}
    >
      {isPreview ? (
        <>
          <FileCode className="w-4 h-4 mr-2" />
          {t("richEditor.htmlEmbed.editHtml")}
        </>
      ) : (
        <>
          <Eye className="w-4 h-4 mr-2" />
          {t("richEditor.htmlEmbed.preview")}
        </>
      )}
    </Button>
  );
}

// Extensions array
export const extensions = [
  boldExtension,
  italicExtension,
  underlineExtension,
  strikethroughExtension,
  linkExtension.configure({
    linkSelectedTextOnPaste: true,
    autoLinkText: true,
    autoLinkUrls: true,
  }),
  horizontalRuleExtension,
  tableExt,
  listExtension,
  historyExtension,
  imageExtension,
  blockFormatExtension,
  htmlExtension,
  markdownExt,
  codeExtension,
  codeFormatExtension,
  new HTMLEmbedExtension().configure({
    toggleRenderer: ({ isPreview, onClick, style }) => (
      <HTMLEmbedToggle isPreview={isPreview} onClick={onClick} style={style} />
    ),
    markdownExtension: markdownExt,
  }),
  floatingToolbarExtension,
  commandPaletteExtension,
  shadcnContextMenuExtension,
  new DraggableBlockExtension().configure({
    // Create fresh instance to avoid caching issues when switching templates
    buttonStackPosition: "right",
  }),
] as const;

// Create a typed editor system for these specific extensions
const { Provider, useEditor } = createEditorSystem<typeof extensions>();

// Extract the types for our specific extensions
type EditorCommands = BaseCommands & ExtractCommands<typeof extensions>;
type EditorStateQueries = ExtractStateQueries<typeof extensions>;
type ExtensionNames = (typeof extensions)[number]["name"];

// Helper to convert file to base64 Data URL
const fileToDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// Custom hook for image handling
function useImageHandlers(commands: EditorCommands) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlers = useMemo(
    () => ({
      insertImageFromUrl: (url: string, alt = "", caption?: string) => {
        commands.insertImage({ src: url, alt, caption });
      },

      insertImageFromFile: async (file: File, alt = "", caption?: string) => {
        if (imageExtension.config.uploadHandler) {
          try {
            const src = await imageExtension.config.uploadHandler(file);
            commands.insertImage({ src, alt: alt || file.name, caption, file });
          } catch (error) {
            console.error("Failed to upload image:", error);
            // Fallback to base64 URL
            const src = await fileToDataURL(file).catch(() => "");
            commands.insertImage({ src, alt: alt || file.name, caption, file });
          }
        } else {
          const src = await fileToDataURL(file).catch(() => "");
          commands.insertImage({ src, alt: alt || file.name, caption, file });
        }
      },

      setImageAlignment: (alignment: "left" | "center" | "right" | "none") => {
        commands.setImageAlignment(alignment);
      },

      setImageCaption: (caption: string) => {
        commands.setImageCaption(caption);
      },
    }),
    [commands],
  );

  return { handlers, fileInputRef };
}

// Link Dialog Component
function LinkDialog({
  isOpen,
  onOpenChange,
  initialUrl = "",
  onSubmit,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialUrl?: string;
  onSubmit: (data: { url: string }) => void;
}) {
  const { t } = useTranslation();
  const [url, setUrl] = useState(initialUrl);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setUrl(initialUrl);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen, initialUrl]);

  const handleSubmit = () => {
    if (url.trim()) {
      onSubmit({ url: url.trim() });
      onOpenChange(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <ShadcnDialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <LinkIcon className="h-5 w-5" />
            <DialogTitle>{t("richEditor.link.dialogTitle")}</DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="link-url">{t("richEditor.link.urlLabel")}</Label>
            <Input
              id="link-url"
              type="url"
              placeholder={t("richEditor.link.urlPlaceholder")}
              value={url}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setUrl(e.target.value)
              }
              onKeyDown={handleKeyDown}
              autoFocus
            />
          </div>
        </div>

        <DialogFooter>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="button" onClick={handleSubmit} disabled={!url.trim()}>
              {t("richEditor.link.insert")}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </ShadcnDialog>
  );
}

// Image Dialog Component
function ImageDialog({
  isOpen,
  onOpenChange,
  onSubmit,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    activeTab: "upload" | "url";
    url: string;
    alt: string;
    caption: string;
    file: File | null;
  }) => void;
}) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<"upload" | "url">("upload");
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setActiveTab("upload");
        setUrl("");
        setAlt("");
        setCaption("");
        setFile(null);
        setDragOver(false);
        setShowAdvanced(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleSubmit = () => {
    onSubmit({ activeTab, url, alt, caption, file });
    onOpenChange(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (activeTab === "url" ? url.trim() : file)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0]) {
      setFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0 && files[0]) {
      setFile(files[0]);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Check if we have valid content to show advanced options
  const hasValidContent = activeTab === "upload" ? !!file : !!url.trim();

  return (
    <ShadcnDialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            <DialogTitle>{t("richEditor.image.dialogTitle")}</DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <Tabs
            value={activeTab}
            onValueChange={(value: string) =>
              setActiveTab(value as "upload" | "url")
            }
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="upload" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                {t("richEditor.image.tabUpload")}
              </TabsTrigger>
              <TabsTrigger value="url" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                {t("richEditor.image.tabUrl")}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>{t("richEditor.image.uploadLabel")}</Label>
                {!file ? (
                  <div
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
                      dragOver
                        ? "border-primary bg-primary/5"
                        : "border-muted-foreground/25 hover:border-muted-foreground/50"
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <CloudUpload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground mb-2">
                      {t("richEditor.image.dropHint")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t("richEditor.image.dropSupports")}
                    </p>
                  </div>
                ) : (
                  <div className="border rounded-lg p-4 bg-muted/20">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded border overflow-hidden bg-muted shrink-0">
                        <Image
                          src={URL.createObjectURL(file)}
                          alt={t("richEditor.image.previewAlt")}
                          width={64}
                          height={64}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveFile}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  size={125000}
                />
              </div>
            </TabsContent>

            <TabsContent value="url" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="image-url">
                  {t("richEditor.image.urlLabel")}
                </Label>
                <Input
                  id="image-url"
                  type="url"
                  placeholder={t("richEditor.image.urlPlaceholder")}
                  value={url}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setUrl(e.target.value)
                  }
                  onKeyDown={handleKeyDown}
                />
              </div>
            </TabsContent>

            {/* Advanced Options - only show when we have valid content */}
            {hasValidContent && (
              <Collapsible
                open={showAdvanced}
                onOpenChange={setShowAdvanced}
                className="mt-4"
              >
                <CollapsibleTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full justify-between p-2 h-auto"
                  >
                    <span className="text-sm font-medium">
                      {t("richEditor.image.advancedOptions")}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        showAdvanced ? "rotate-180" : ""
                      }`}
                    />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="image-alt">
                      {t("richEditor.image.altLabel")}
                    </Label>
                    <Input
                      id="image-alt"
                      placeholder={t("richEditor.image.altPlaceholder")}
                      value={alt}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setAlt(e.target.value)
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="image-caption">
                      {t("richEditor.image.captionLabel")}
                    </Label>
                    <Input
                      id="image-caption"
                      placeholder={t("richEditor.image.captionPlaceholder")}
                      value={caption}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setCaption(e.target.value)
                      }
                    />
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}
          </Tabs>
        </div>

        <DialogFooter>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={activeTab === "upload" ? !file : !url.trim()}
            >
              {t("richEditor.image.insert")}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </ShadcnDialog>
  );
}

// Floating Toolbar Component
function FloatingToolbarRenderer({
  openLinkDialog,
}: {
  openLinkDialog: (options?: { initialUrl?: string }) => void;
}) {
  const { t } = useTranslation();
  const { commands, activeStates, extensions, hasExtension } = useEditor();
  const [isVisible, setIsVisible] = useState(false);
  const [selectionRect, setSelectionRect] = useState<SelectionRect | null>(
    null,
  );

  const floatingExtension = extensions.find(
    (ext) => ext.name === "floatingToolbar",
  ) as FloatingToolbarExtension;

  useEffect(() => {
    if (!floatingExtension) return;

    const checkState = () => {
      const visible = floatingExtension.getIsVisible();
      const rect = floatingExtension.getSelectionRect();
      setIsVisible(visible);
      setSelectionRect(rect);
    };

    const interval = setInterval(checkState, 200);
    return () => clearInterval(interval);
  }, [floatingExtension]);

  if (!isVisible || !selectionRect) return null;

  const isImageSelected = activeStates.imageSelected;

  return createPortal(
    <TooltipProvider>
      <div
        className="flex items-center gap-1 p-2 bg-background border border-border rounded-lg shadow-lg"
        style={{
          position: "absolute",
          top: selectionRect.y,
          ...(selectionRect.positionFromRight
            ? { right: 10, left: "auto" }
            : { left: selectionRect.x, right: "auto" }),
          zIndex: 50,
          pointerEvents: "auto",
        }}
      >
        {isImageSelected ? (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={
                    activeStates.isImageAlignedLeft ? "outline" : "default"
                  }
                  pressed={activeStates.isImageAlignedLeft}
                  onPressedChange={() => commands.setImageAlignment("left")}
                >
                  <AlignLeft className="h-4 w-4" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.alignLeft")}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={
                    activeStates.isImageAlignedCenter ? "outline" : "default"
                  }
                  pressed={activeStates.isImageAlignedCenter}
                  onPressedChange={() => commands.setImageAlignment("center")}
                >
                  <AlignCenter className="h-4 w-4" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.alignCenter")}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={
                    activeStates.isImageAlignedRight ? "outline" : "default"
                  }
                  pressed={activeStates.isImageAlignedRight}
                  onPressedChange={() => commands.setImageAlignment("right")}
                >
                  <AlignRight className="h-4 w-4" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.alignRight")}
              </TooltipContent>
            </Tooltip>

            <Separator orientation="vertical" className="h-6" />

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    const caption =
                      prompt(t("richEditor.editCaptionPrompt")) || "";
                    commands.setImageCaption(caption);
                  }}
                >
                  <Type className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.editCaption")}
              </TooltipContent>
            </Tooltip>
          </>
        ) : (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={activeStates.bold ? "outline" : "default"}
                  pressed={activeStates.bold}
                  onPressedChange={() => commands.toggleBold()}
                >
                  <Bold className="h-4 w-4" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>{t("richEditor.tooltip.bold")}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={activeStates.italic ? "outline" : "default"}
                  pressed={activeStates.italic}
                  onPressedChange={() => commands.toggleItalic()}
                >
                  <Italic className="h-4 w-4" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>{t("richEditor.tooltip.italic")}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={activeStates.underline ? "outline" : "default"}
                  pressed={activeStates.underline}
                  onPressedChange={() => commands.toggleUnderline()}
                >
                  <Underline className="h-4 w-4" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.underline")}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={activeStates.strikethrough ? "outline" : "default"}
                  pressed={activeStates.strikethrough}
                  onPressedChange={() => commands.toggleStrikethrough()}
                >
                  <Strikethrough className="h-4 w-4" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.strikethrough")}
              </TooltipContent>
            </Tooltip>

            <Separator orientation="vertical" className="h-6" />

            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={activeStates.code ? "outline" : "default"}
                  pressed={activeStates.code}
                  onPressedChange={() => commands.formatText("code")}
                >
                  <Code className="h-4 w-4" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.inlineCode")}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={activeStates.isLink ? "outline" : "default"}
                  pressed={activeStates.isLink}
                  disabled={
                    !activeStates.isTextSelected && !activeStates.isLink
                  }
                  onPressedChange={() => {
                    if (activeStates.isLink) {
                      commands.removeLink();
                    } else if (activeStates.isTextSelected) {
                      openLinkDialog({});
                    }
                  }}
                >
                  {activeStates.isLink ? (
                    <Unlink className="h-4 w-4" />
                  ) : (
                    <LinkIcon className="h-4 w-4" />
                  )}
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>
                {activeStates.isLink
                  ? t("richEditor.tooltip.removeLink")
                  : t("richEditor.tooltip.addLink")}
              </TooltipContent>
            </Tooltip>

            <Separator orientation="vertical" className="h-6" />

            {hasExtension("list") && (
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Toggle
                      size="sm"
                      pressed={activeStates.unorderedList}
                      onPressedChange={() => commands.toggleUnorderedList()}
                    >
                      <List className="h-4 w-4" />
                    </Toggle>
                  </TooltipTrigger>
                  <TooltipContent>
                    {t("richEditor.tooltip.bulletList")}
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Toggle
                      size="sm"
                      pressed={activeStates.orderedList}
                      onPressedChange={() => commands.toggleOrderedList()}
                    >
                      <ListOrdered className="h-4 w-4" />
                    </Toggle>
                  </TooltipTrigger>
                  <TooltipContent>
                    {t("richEditor.tooltip.numberedList")}
                  </TooltipContent>
                </Tooltip>
              </>
            )}
          </>
        )}
      </div>
    </TooltipProvider>,
    document.body,
  );
}

// Toolbar Component
function Toolbar({
  commands,
  hasExtension,
  activeStates,
  onCommandPaletteOpen,
  openLinkDialog,
  openImageDialog,
}: {
  commands: EditorCommands;
  hasExtension: (name: ExtensionNames) => boolean;
  activeStates: EditorStateQueries;
  onCommandPaletteOpen: () => void;
  openLinkDialog: (options?: { initialUrl?: string }) => void;
  openImageDialog: () => void;
}) {
  const { t } = useTranslation();
  const [showTableDialog, setShowTableDialog] = useState(false);
  const [tableConfig, setTableConfig] = useState<TableConfig>({
    rows: 3,
    columns: 3,
    includeHeaders: false,
  });

  const blockFormatOptions = [
    {
      value: "p",
      label: t("richEditor.blockFormat.paragraph"),
      icon: <FileText className="h-4 w-4" />,
    },
    {
      value: "h1",
      label: t("richEditor.blockFormat.heading1"),
      icon: <Hash className="h-4 w-4" />,
    },
    {
      value: "h2",
      label: t("richEditor.blockFormat.heading2"),
      icon: <Hash className="h-4 w-4" />,
    },
    {
      value: "h3",
      label: t("richEditor.blockFormat.heading3"),
      icon: <Hash className="h-4 w-4" />,
    },
    {
      value: "quote",
      label: t("richEditor.blockFormat.quote"),
      icon: <Quote className="h-4 w-4" />,
    },
  ];

  const currentBlockFormat = activeStates.isH1
    ? "h1"
    : activeStates.isH2
      ? "h2"
      : activeStates.isH3
        ? "h3"
        : activeStates.isQuote
          ? "quote"
          : "p";

  const handleBlockFormatChange = (value: string) => {
    if (value === "p") commands.toggleParagraph();
    else if (value.startsWith("h"))
      commands.toggleHeading(value as "h1" | "h2" | "h3");
    else if (value === "quote") commands.toggleQuote();
  };

  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center gap-2 p-2 bg-transparent border">
        {/* Text Formatting Section */}
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                variant={activeStates.bold ? "outline" : "default"}
                pressed={activeStates.bold}
                onPressedChange={() => commands.toggleBold()}
              >
                <Bold className="h-4 w-4" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>
              {t("richEditor.tooltip.boldShortcut")}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                variant={activeStates.italic ? "outline" : "default"}
                pressed={activeStates.italic}
                onPressedChange={() => commands.toggleItalic()}
              >
                <Italic className="h-4 w-4" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>
              {t("richEditor.tooltip.italicShortcut")}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                variant={activeStates.underline ? "outline" : "default"}
                pressed={activeStates.underline}
                onPressedChange={() => commands.toggleUnderline()}
              >
                <Underline className="h-4 w-4" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>
              {t("richEditor.tooltip.underlineShortcut")}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                variant={activeStates.strikethrough ? "outline" : "default"}
                pressed={activeStates.strikethrough}
                onPressedChange={() => commands.toggleStrikethrough()}
              >
                <Strikethrough className="h-4 w-4" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>
              {t("richEditor.tooltip.strikethrough")}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                variant={activeStates.code ? "outline" : "default"}
                pressed={activeStates.code}
                onPressedChange={() => commands.formatText("code")}
              >
                <Code className="h-4 w-4" />
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>
              {t("richEditor.tooltip.inlineCode")}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Toggle
                size="sm"
                variant={activeStates.isLink ? "outline" : "default"}
                pressed={activeStates.isLink}
                disabled={!activeStates.isTextSelected && !activeStates.isLink}
                onPressedChange={() => {
                  if (activeStates.isLink) {
                    commands.removeLink();
                  } else {
                    openLinkDialog({});
                  }
                }}
              >
                {activeStates.isLink ? (
                  <Unlink className="h-4 w-4" />
                ) : (
                  <LinkIcon className="h-4 w-4" />
                )}
              </Toggle>
            </TooltipTrigger>
            <TooltipContent>
              {activeStates.isLink
                ? t("richEditor.tooltip.removeLink")
                : t("richEditor.tooltip.insertLink")}
            </TooltipContent>
          </Tooltip>
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* Block Format Section */}
        {hasExtension("blockFormat") && (
          <div className="flex items-center gap-1">
            <Select
              value={currentBlockFormat}
              onValueChange={handleBlockFormatChange}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <SelectTrigger className="w-52 h-8">
                    <SelectValue />
                  </SelectTrigger>
                </TooltipTrigger>
                <TooltipContent>
                  {t("richEditor.tooltip.textFormat")}
                </TooltipContent>
              </Tooltip>
              <SelectContent>
                {blockFormatOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      {option.icon}
                      {option.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <Separator orientation="vertical" className="h-6" />

        {/* Lists Section */}
        {hasExtension("list") && (
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={activeStates.unorderedList ? "outline" : "default"}
                  pressed={activeStates.unorderedList}
                  onPressedChange={() => commands.toggleUnorderedList()}
                >
                  <List className="h-4 w-4" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.bulletList")}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={activeStates.orderedList ? "outline" : "default"}
                  pressed={activeStates.orderedList}
                  onPressedChange={() => commands.toggleOrderedList()}
                >
                  <ListOrdered className="h-4 w-4" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.numberedList")}
              </TooltipContent>
            </Tooltip>

            {(activeStates.unorderedList || activeStates.orderedList) && (
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => commands.indentList()}
                    >
                      <Indent className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {t("richEditor.tooltip.indentList")}
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => commands.outdentList()}
                    >
                      <Outdent className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {t("richEditor.tooltip.outdentList")}
                  </TooltipContent>
                </Tooltip>
              </>
            )}
          </div>
        )}

        <Separator orientation="vertical" className="h-6" />

        {/* Media & Content Section */}
        <div className="flex items-center gap-1">
          {/* Image Insert */}
          {hasExtension("image") && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={openImageDialog}
                >
                  <ImageIcon className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.insertImage")}
              </TooltipContent>
            </Tooltip>
          )}

          {/* Table Insert */}
          {hasExtension("table") && (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowTableDialog(true)}
                  >
                    <TableIcon className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {t("richEditor.tooltip.insertTable")}
                </TooltipContent>
              </Tooltip>

              <ShadcnDialog
                open={showTableDialog}
                onOpenChange={setShowTableDialog}
              >
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>
                      {t("richEditor.table.dialogTitle")}
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="rows">
                          {t("richEditor.table.rowsLabel")}
                        </Label>
                        <Input
                          id="rows"
                          type="number"
                          min="1"
                          max="20"
                          value={tableConfig.rows}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setTableConfig((prev: TableConfig) => ({
                              ...prev,
                              rows: parseInt(e.target.value) || 1,
                            }))
                          }
                          onKeyDown={(
                            e: React.KeyboardEvent<HTMLInputElement>,
                          ) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              commands.insertTable(tableConfig);
                              setShowTableDialog(false);
                            }
                          }}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="columns">
                          {t("richEditor.table.columnsLabel")}
                        </Label>
                        <Input
                          id="columns"
                          type="number"
                          min="1"
                          max="20"
                          value={tableConfig.columns}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setTableConfig((prev: TableConfig) => ({
                              ...prev,
                              columns: parseInt(e.target.value) || 1,
                            }))
                          }
                          onKeyDown={(
                            e: React.KeyboardEvent<HTMLInputElement>,
                          ) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              commands.insertTable(tableConfig);
                              setShowTableDialog(false);
                            }
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="headers"
                        checked={tableConfig.includeHeaders || false}
                        onCheckedChange={(checked: boolean) =>
                          setTableConfig((prev: TableConfig) => ({
                            ...prev,
                            includeHeaders: checked,
                          }))
                        }
                      />
                      <Label htmlFor="headers">
                        {t("richEditor.table.includeHeaders")}
                      </Label>
                    </div>
                  </div>
                  <DialogFooter>
                    <div className="flex justify-end space-x-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowTableDialog(false)}
                      >
                        {t("common.cancel")}
                      </Button>
                      <Button
                        type="button"
                        onClick={() => {
                          commands.insertTable(tableConfig);
                          setShowTableDialog(false);
                        }}
                      >
                        {t("richEditor.table.insert")}
                      </Button>
                    </div>
                  </DialogFooter>
                </DialogContent>
              </ShadcnDialog>
            </>
          )}

          {/* Horizontal Rule */}
          {hasExtension("horizontalRule") && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => commands.insertHorizontalRule()}
                >
                  <Minus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.insertHorizontalRule")}
              </TooltipContent>
            </Tooltip>
          )}

          {/* HTML Embed */}
          {hasExtension("htmlEmbed") && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle
                  size="sm"
                  variant={
                    activeStates.isHTMLEmbedSelected ? "outline" : "default"
                  }
                  pressed={activeStates.isHTMLEmbedSelected}
                  onPressedChange={() => commands.insertHTMLEmbed()}
                >
                  <FileCode className="h-4 w-4" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>
                {t("richEditor.tooltip.htmlEmbed")}
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* History Section */}
        {hasExtension("history") && (
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={!activeStates.canUndo}
                  onClick={() => commands.undo()}
                >
                  <Undo className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t("richEditor.tooltip.undo")}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={!activeStates.canRedo}
                  onClick={() => commands.redo()}
                >
                  <Redo className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t("richEditor.tooltip.redo")}</TooltipContent>
            </Tooltip>
          </div>
        )}

        <Separator orientation="vertical" className="h-6" />

        {/* Utility Section */}
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={onCommandPaletteOpen}
              >
                <CommandIcon className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {t("richEditor.tooltip.commandPalette")}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}

// Error Boundary Component
function ErrorBoundary({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

// Main Editor Content Component
function EditorContent({
  className,
  onReady,
  onChange,
}: {
  className?: string;
  onReady?: (methods: RichTextEditorRef) => void;
  onChange?: (markdown: string, html: string) => void;
}) {
  const { t } = useTranslation();
  const { commands, hasExtension, activeStates, lexical: editor } = useEditor();
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [linkInitial, setLinkInitial] = useState({ url: "" });
  const commandsRef = useRef<EditorCommands>(commands);
  const editorRef = useRef<typeof editor | null>(editor);

  // Store onReady in ref to avoid infinite loops
  const onReadyRef = useRef(onReady);
  const readyCalledRef = useRef(false);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    commandsRef.current = commands;
  }, [commands]);

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  const methods = useMemo<RichTextEditorRef>(
    () => ({
      injectMarkdown: (content: string) => {
        if (editorRef.current) {
          editorRef.current.update(() => {
            commandsRef.current.importFromMarkdown(content, {
              immediate: true,
            });
          });
        }
      },
      injectHTML: (content: string) => {
        if (editorRef.current) {
          editorRef.current.update(() => {
            commandsRef.current.importFromHTML(content);
          });
        }
      },
      getMarkdown: () => {
        // Use the MarkdownExtension's own exportToMarkdown command which
        // respects all configured custom transformers (ALL_MARKDOWN_TRANSFORMERS).
        // Calling $convertToMarkdownString directly bypasses those registrations.
        return commandsRef.current.exportToMarkdown();
      },
      getHTML: () => {
        let htmlVal = "";
        const currentEditor = editorRef.current;
        if (currentEditor) {
          currentEditor.read(() => {
            htmlVal = $generateHtmlFromNodes(currentEditor);
          });
        }
        return htmlVal;
      },
    }),
    [], // No dependencies to prevent recreation
  );

  const { handlers: imageHandlers } = useImageHandlers(commands);

  const openLinkDialog = useCallback(
    (options: { initialUrl?: string } = {}) => {
      const { initialUrl = "" } = options;
      setLinkInitial({ url: initialUrl });
      setLinkDialogOpen(true);
    },
    [],
  );

  const handleLinkSubmit = useCallback(
    ({ url }: { url: string }) => {
      commands.insertLink(url);
    },
    [commands],
  );

  const handleImageSubmit = useCallback(
    ({
      activeTab,
      url,
      alt,
      caption,
      file,
    }: {
      activeTab: "upload" | "url";
      url: string;
      alt: string;
      caption: string;
      file: File | null;
    }) => {
      if (activeTab === "upload" && file) {
        imageHandlers.insertImageFromFile(file, alt, caption);
      } else if (activeTab === "url" && url.trim()) {
        imageHandlers.insertImageFromUrl(url.trim(), alt, caption);
      }
    },
    [imageHandlers],
  );

  const paletteExtension = useMemo(() => {
    return extensions.find((ext) => ext.name === "commandPalette") as
      | CommandPaletteExtension
      | undefined;
  }, []);

  // Sync state with CommandPaletteExtension
  useEffect(() => {
    if (!paletteExtension) return;
    return paletteExtension.subscribe((isOpen: boolean) => {
      setCommandPaletteOpen(isOpen);
    });
  }, [paletteExtension]);

  useEffect(() => {
    if (!editor) return;
    // Registramos un listener de actualización en Lexical.
    // Usamos editor.read() en vez de editorState.read() porque
    // $generateHtmlFromNodes necesita que haya un editor "activo" en el contexto,
    // y sólo editor.read() lo establece correctamente.
    const unregisterUpdateListener = editor.registerUpdateListener(() => {
      editor.read(() => {
        const markdown = methods.getMarkdown();
        const html = methods.getHTML();

        // Llamamos a la prop onChange si existe
        onChange?.(markdown, html);
      });
    });
    return () => {
      unregisterUpdateListener();
    };
  }, [editor, onChange, methods]);

  // Register palette commands and keyboard shortcuts whenever commands stabilize.
  // This is intentionally separate from the onReady effect so that re-runs here
  // (triggered by commands.registerCommand causing a Lexical state update) do NOT
  // cancel the onReady timer.
  useEffect(() => {
    if (!editor || !commands) return;

    const paletteCommands = commandsToCommandPaletteItems(commands);
    paletteCommands.forEach((cmd) => commands.registerCommand(cmd));

    const unregisterShortcuts = registerKeyboardShortcuts(
      commands,
      document.body,
    );

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(true);
        commands.showCommandPalette();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      unregisterShortcuts();
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [editor, commands]);

  // Call onReady exactly once, after the first stable editor render.
  // readyCalledRef is set INSIDE the timer so that a cleanup-triggered cancellation
  // (e.g. commands changing reference) does not permanently block the callback.
  useEffect(() => {
    if (!editor || readyCalledRef.current) return;

    // Defer so editor.update() inside injectHTML/injectMarkdown does not trigger
    // Lexical's flushSync while React is still committing updates.
    const timer = setTimeout(() => {
      readyCalledRef.current = true;
      onReadyRef.current?.(methods);
    }, 0);

    return () => clearTimeout(timer);
  }, [editor, methods]);

  return (
    <div className={cn("flex flex-col min-h-[500px]", className)}>
      {/* Sticky Toolbar Header - only show in visual mode */}

      <div className="z-10 bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/60 border-b border-border">
        <div className="px-4 py-3">
          <Toolbar
            commands={commands}
            hasExtension={hasExtension}
            activeStates={activeStates}
            onCommandPaletteOpen={() => setCommandPaletteOpen(true)}
            openLinkDialog={openLinkDialog}
            openImageDialog={() => setImageDialogOpen(true)}
          />
        </div>
      </div>

      <div className="relative ">
        {/* Editor Content - Always render RichText but control visibility */}
        <div
          className="min-h-[400px] prose prose-lg max-w-none p-4"
          style={{ display: "block" }}
        >
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                className={richTextEditorTheme.contentEditable}
              />
            }
            placeholder={
              <div className={richTextEditorTheme.placeholder}>
                {t("richEditor.placeholder")}
              </div>
            }
            ErrorBoundary={ErrorBoundary}
          />
          <FloatingToolbarRenderer openLinkDialog={openLinkDialog} />
        </div>
      </div>

      {/* Dialogs */}
      <LinkDialog
        isOpen={linkDialogOpen}
        onOpenChange={setLinkDialogOpen}
        initialUrl={linkInitial.url}
        onSubmit={handleLinkSubmit}
      />

      <ImageDialog
        isOpen={imageDialogOpen}
        onOpenChange={setImageDialogOpen}
        onSubmit={handleImageSubmit}
      />

      {/* Command Palette */}
      <CommandDialog
        open={commandPaletteOpen}
        onOpenChange={(open) => {
          setCommandPaletteOpen(open);
          if (!open) {
            commands.hideCommandPalette();
          }
        }}
      >
        <CommandInput
          placeholder={t("richEditor.commandPalette.placeholder")}
        />
        <CommandList>
          <CommandEmpty>
            {t("richEditor.commandPalette.noResults")}
          </CommandEmpty>
          {Object.entries(
            commandsToCommandPaletteItems(commands).reduce(
              (groups, cmd) => {
                const category = cmd.category || "Other";
                if (!groups[category]) groups[category] = [];
                groups[category].push(cmd);
                return groups;
              },
              {} as Record<
                string,
                ReturnType<typeof commandsToCommandPaletteItems>
              >,
            ),
          ).map(([category, categoryCommands]) => (
            <CommandGroup key={category} heading={category}>
              {categoryCommands.map((cmd: CommandPaletteItem) => (
                <CommandItem
                  key={cmd.id}
                  onSelect={() => {
                    cmd.action();
                    setCommandPaletteOpen(false);
                  }}
                >
                  {cmd.label}
                  {cmd.shortcut && (
                    <CommandShortcut>{cmd.shortcut}</CommandShortcut>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </div>
  );
}

// Main Template Component
interface RichTextEditorProps {
  className?: string;
  onReady?: (methods: RichTextEditorRef) => void;
  onChange?: (markdown: string, html: string) => void;
}

export const RichTextEditor = forwardRef<
  RichTextEditorRef,
  RichTextEditorProps
>(({ className, onReady, onChange }, ref) => {
  const [editorMethods, setEditorMethods] = useState<RichTextEditorRef | null>(
    null,
  );

  // Configure image extension
  useEffect(() => {
    imageExtension.configure({
      uploadHandler: async (file: File) => {
        const base64Url = await fileToDataURL(file);
        return base64Url;
      },
      defaultAlignment: "center",
      resizable: true,
      pasteListener: { insert: true, replace: true },
      debug: false,
    });
  }, []);

  // Handle when editor is ready
  const handleEditorReady = useCallback(
    (methods: RichTextEditorRef) => {
      setEditorMethods(methods);
      onReady?.(methods);
    },
    [onReady],
  );

  // Expose methods via ref
  useImperativeHandle(
    ref,
    () => ({
      injectMarkdown: (content: string) =>
        editorMethods?.injectMarkdown(content),
      injectHTML: (content: string) => editorMethods?.injectHTML(content),
      getMarkdown: () => editorMethods?.getMarkdown() || "",
      getHTML: () => editorMethods?.getHTML() || "",
    }),
    [editorMethods],
  );

  return (
    <div className={`shadcn-editor-wrapper ${className || ""}`}>
      <Provider extensions={extensions} config={{ theme: richTextEditorTheme }}>
        <EditorContent
          className={className}
          onReady={handleEditorReady}
          onChange={onChange}
        />
      </Provider>
    </div>
  );
});

RichTextEditor.displayName = "RichTextEditor";
