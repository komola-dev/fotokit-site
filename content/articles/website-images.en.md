---
title: How to prepare images so your website stays fast
description: Size, format, compression and lazy loading: a practical order for site owners and authors.
---
Images often make up most of a page's weight. If you upload photos straight from a camera, a visitor on mobile data will wait several seconds or simply leave. Preparation takes a couple of minutes and usually makes images several times lighter.

## Step 1. Reduce the dimensions

Start with pixels: this gives the biggest gain. A phone photo is about 4000 pixels wide, while its place in an article is often 800. The browser will shrink it anyway, but only after downloading the whole thing.

Width guidelines:

| Where the picture goes | Width |
| --- | --- |
| Full-screen background | 1920–2400 px |
| Illustration in an article | 1200–1600 px |
| Product card | 800–1000 px |
| Thumbnail in a list | 300–600 px |

These numbers are roughly double the visible size. That leaves room for high-density screens, where one layout pixel covers two or three physical ones. Use [Resize image](/resize-image): upload the whole batch and set the width.

## Step 2. Choose the format

- **Photos**: WebP. All modern browsers support it.
- **Logos and icons**: SVG if you have the source.
- **Screenshots and diagrams**: PNG or lossless WebP.

You can turn JPG into WebP [here](/convert-from-jpg).

## Step 3. Compress

For photos, 75 to 85% quality looks almost the same as the original on screen. Below 60%, blotches appear in skies and skin. Judge the result at the size visitors will see, not under a magnifying glass.

A sensible target is up to 200 KB for an article illustration and up to 50 KB for a thumbnail.

## Step 4. Help the browser

If you work with code, add a few attributes to the img tag:

- **width and height**: the browser reserves space, so text does not jump while loading;
- **loading="lazy"**: pictures below the first screen load only when the visitor scrolls to them;
- **srcset**: a phone gets a small version and a large monitor gets a big one.

Do not delay the main picture at the top of the page: it determines how quickly the page looks ready.

Website builders and content systems do much of this for you. Still, it is better to reduce oversized originals beforehand.

## Step 5. Label it

**File name.** Instead of IMG_4821.jpg, say what is shown: red-sneakers.jpg.

**The alt attribute.** Describe the picture briefly. Screen readers read it aloud, and it appears if the image fails to load. Leave alt empty for purely decorative pictures.

## Check the result

Open the page in Google's PageSpeed Insights. It shows which images are too large and how much you can save. Also try the site on a phone over a mobile network: how it feels tells you as much as the numbers.

And remember about rights. Use pictures you took yourself, bought or found under a suitable license.
