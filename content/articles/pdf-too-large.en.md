---
title: PDF too large to email: what to do
description: Why a document weighs tens of megabytes, how to reduce it, and what to do if compression does not help.
---
The email will not send because the attachment exceeds the limit, yet the document is only a few pages long. The pictures inside are almost always to blame, and that can be fixed.

## What limits exist

Every mail service has its own. Gmail, for example, accepts attachments up to 25 MB. Corporate mail often allows less, and the recipient's limit may differ from yours.

There is also a hidden catch. Attachments are re-encoded when sent and grow by about a third, so a 20 MB file may fail where 25 MB is allowed. Aim for 15 to 18 MB, or better, much less: the recipient may be opening it on a phone.

## Why the PDF is so heavy

- **High-resolution scans.** A color A4 page at 600 DPI has four times as many dots as at 300. That is unnecessary for reading and office printing.
- **Photos straight from a camera.** The picture is postcard-sized on the page, but the full frame is stored in the file.
- **Embedded fonts.** They usually take little space but sometimes add a couple of megabytes.
- **Edit history.** Some programs append changes to the end of the file and keep old versions of objects.

A text-only document is almost always light: a hundred pages can take less than a megabyte.

## How to reduce the file

1. Open [Compress PDF](/compress-pdf) and upload the document.
2. Start with the recommended level. It targets 120 DPI, which is enough for reading on screen and sending.
3. Download the result and check small text, stamps and signatures on scans.
4. If the file is still too big, take the **original** and try the maximum level. Do not compress an already compressed copy: losses add up.

If you need to search and copy the text, choose the light level: it does not turn pages into pictures.

## If compression barely helped

The images are already compressed, or there are none. Other options remain:

- **Send a link.** Upload the file to cloud storage and give access only to the recipient. For large documents this is the easiest way.
- **Split it.** Many viewers let you print selected pages to a new PDF.
- **Rebuild it.** If the document consists of photos, reduce them and [create the PDF again](/images-to-pdf).
- **Scan differently.** 200 to 300 DPI in grayscale is enough for text. Use color only when it matters.

A ZIP archive usually does not help: PDF contents are already compressed, so the gain is small.

## When not to compress

**A digitally signed document.** Any change invalidates the signature. Compress first, then sign.

**Artwork for a print shop.** Printing needs full-quality images, usually 300 DPI. Send such a file as a link.

**The archive copy.** Keep the original and use the compressed copy for sending.
