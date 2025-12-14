import React from "react";

/**
 * Parse markdown-style text and convert to React elements
 * - Bold text: **text** becomes <strong>text</strong>
 * - Bullet points: * item or • item stays as plain text bullets
 */
export function parseMarkdownText(text: string): React.ReactNode[] {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];

  lines.forEach((line, lineIndex) => {
    if (!line.trim()) {
      // Empty line - add spacing
      elements.push(<br key={`br-${lineIndex}`} />);
      return;
    }

    // Check if line starts with bullet (* or •)
    const isBullet = line.trim().startsWith("*") || line.trim().startsWith("•");
    let content = isBullet ? line.trim().substring(1).trim() : line;

    // Parse bold text (**text**)
    const parts: (string | React.ReactNode)[] = [];
    let lastIndex = 0;
    const boldRegex = /\*\*(.+?)\*\*/g;
    let match;

    while ((match = boldRegex.exec(content)) !== null) {
      // Add text before bold
      if (match.index > lastIndex) {
        parts.push(content.substring(lastIndex, match.index));
      }
      // Add bold text
      parts.push(
        <strong key={`bold-${lineIndex}-${match.index}`} className="font-semibold">
          {match[1]}
        </strong>
      );
      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }

    // Wrap in appropriate element
    if (isBullet) {
      elements.push(
        <div key={`line-${lineIndex}`} className="flex gap-2 mb-2">
          <span className="text-white/90 mt-0.5">•</span>
          <span className="text-white/90 flex-1">{parts}</span>
        </div>
      );
    } else {
      elements.push(
        <p key={`line-${lineIndex}`} className="text-white/90 mb-2">
          {parts}
        </p>
      );
    }
  });

  return elements;
}
