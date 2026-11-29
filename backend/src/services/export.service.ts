import { jsPDF } from 'jspdf';
import { Document, Paragraph, TextRun, HeadingLevel, Packer } from 'docx';
import { IScript } from '../types';

export class ExportService {
  static exportToTxt(script: IScript, includeScenes = false, includeSeo = false): string {
    let output = `TITLE: ${script.title}\n`;
    output += `TOPIC: ${script.topic}\n`;
    output += `TARGET AUDIENCE: ${script.targetAudience}\n`;
    output += `VIDEO TYPE: ${script.videoType}\n`;
    output += `ESTIMATED DURATION: ${script.estimatedDurationMinutes} mins (${script.wordCount} words)\n`;
    output += `=================================================================\n\n`;

    output += script.fullScript || '';

    if (includeScenes && script.scenes && script.scenes.length > 0) {
      output += `\n\n=================================================================\n`;
      output += `SCENE-BY-SCENE PRODUCTION BREAKDOWN\n`;
      output += `=================================================================\n\n`;

      script.scenes.forEach(s => {
        output += `[SCENE ${s.sceneNumber}: ${s.title || 'Scene'}] (~${s.estimatedDurationSeconds || 0}s)\n`;
        output += `NARRATION: ${s.narration}\n`;
        output += `VISUAL: ${s.visualDescription}\n`;
        if (s.bRollSuggestions) output += `B-ROLL: ${s.bRollSuggestions}\n`;
        if (s.onScreenText) output += `TEXT OVERLAY: ${s.onScreenText}\n`;
        if (s.cameraSuggestions) output += `CAMERA: ${s.cameraSuggestions}\n`;
        output += `TRANSITION: ${s.transition || 'Cut'}\n\n`;
      });
    }

    if (includeSeo && script.seoContent) {
      output += `\n=================================================================\n`;
      output += `YOUTUBE SEO METADATA\n`;
      output += `=================================================================\n\n`;
      output += `TITLE: ${script.seoContent.title || script.title}\n\n`;
      output += `DESCRIPTION:\n${script.seoContent.description}\n\n`;
      output += `TAGS:\n${(script.seoContent.tags || []).join(', ')}\n\n`;
      output += `HASHTAGS:\n${(script.seoContent.hashtags || []).join(' ')}\n\n`;
      output += `MAIN KEYWORD: ${script.seoContent.mainKeyword}\n`;
      output += `SUPPORTING KEYWORDS: ${(script.seoContent.supportingKeywords || []).join(', ')}\n`;
    }

    return output;
  }

  static exportToMarkdown(script: IScript, includeScenes = false, includeSeo = false): string {
    let md = `# ${script.title}\n\n`;
    md += `> **Topic:** ${script.topic} | **Audience:** ${script.targetAudience} | **Duration:** ~${script.estimatedDurationMinutes} mins (${script.wordCount} words)\n\n`;
    md += `---\n\n`;
    md += `${script.fullScript}\n\n`;

    if (includeScenes && script.scenes && script.scenes.length > 0) {
      md += `\n---\n\n## 🎬 Scene-by-Scene Production Plan\n\n`;
      script.scenes.forEach(s => {
        md += `### Scene ${s.sceneNumber}: ${s.title || 'Scene'} (${s.estimatedDurationSeconds || 0}s)\n`;
        md += `- **🎙️ Narration:** ${s.narration}\n`;
        md += `- **👁️ Visuals:** ${s.visualDescription}\n`;
        if (s.bRollSuggestions) md += `- **📼 B-Roll:** ${s.bRollSuggestions}\n`;
        if (s.onScreenText) md += `- **🔤 On-Screen Text:** ${s.onScreenText}\n`;
        if (s.cameraSuggestions) md += `- **📹 Camera:** ${s.cameraSuggestions}\n`;
        md += `- **✂️ Transition:** ${s.transition || 'Cut'}\n\n`;
      });
    }

    if (includeSeo && script.seoContent) {
      md += `\n---\n\n## 🔍 YouTube SEO Metadata\n\n`;
      md += `### Description\n\`\`\`\n${script.seoContent.description}\n\`\`\`\n\n`;
      md += `### Tags\n${(script.seoContent.tags || []).map(t => `\`${t}\``).join(' ')}\n\n`;
      md += `### Hashtags\n${(script.seoContent.hashtags || []).join(' ')}\n\n`;
      md += `**Main Keyword:** \`${script.seoContent.mainKeyword}\`\n\n`;
    }

    return md;
  }

  static async exportToPdfBuffer(script: IScript, includeScenes = false, includeSeo = false): Promise<Buffer> {
    const doc = new jsPDF();
    const margin = 15;
    let y = 20;

    doc.setFontSize(18);
    doc.text(script.title.substring(0, 50), margin, y);
    y += 10;

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(
      `Topic: ${script.topic} | Duration: ~${script.estimatedDurationMinutes} mins | Words: ${script.wordCount}`,
      margin,
      y
    );
    y += 12;

    doc.setFontSize(11);
    doc.setTextColor(20);

    const fullText = this.exportToTxt(script, includeScenes, includeSeo);
    const splitLines = doc.splitTextToSize(fullText, 180);

    for (let i = 0; i < splitLines.length; i++) {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(splitLines[i], margin, y);
      y += 6;
    }

    const arrayBuffer = doc.output('arraybuffer');
    return Buffer.from(arrayBuffer);
  }

  static async exportToDocxBuffer(script: IScript, includeScenes = false, includeSeo = false): Promise<Buffer> {
    const paragraphs: Paragraph[] = [
      new Paragraph({
        text: script.title,
        heading: HeadingLevel.TITLE,
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `Topic: ${script.topic} | Words: ${script.wordCount} | Duration: ~${script.estimatedDurationMinutes} mins`,
            italics: true,
            color: '666666',
          }),
        ],
      }),
      new Paragraph({ text: '' }),
    ];

    const lines = (script.fullScript || '').split('\n');
    lines.forEach(line => {
      if (line.startsWith('# ')) {
        paragraphs.push(new Paragraph({ text: line.replace('# ', ''), heading: HeadingLevel.HEADING_1 }));
      } else if (line.startsWith('## ')) {
        paragraphs.push(new Paragraph({ text: line.replace('## ', ''), heading: HeadingLevel.HEADING_2 }));
      } else {
        paragraphs.push(new Paragraph({ text: line }));
      }
    });

    if (includeScenes && script.scenes) {
      paragraphs.push(new Paragraph({ text: 'Scene-by-Scene Breakdown', heading: HeadingLevel.HEADING_1 }));
      script.scenes.forEach(s => {
        paragraphs.push(new Paragraph({ text: `Scene ${s.sceneNumber}: ${s.title || ''}`, heading: HeadingLevel.HEADING_2 }));
        paragraphs.push(new Paragraph({ text: `Narration: ${s.narration}` }));
        paragraphs.push(new Paragraph({ text: `Visual: ${s.visualDescription}` }));
        paragraphs.push(new Paragraph({ text: '' }));
      });
    }

    const doc = new Document({
      sections: [{ properties: {}, children: paragraphs }],
    });

    return await Packer.toBuffer(doc);
  }
}
