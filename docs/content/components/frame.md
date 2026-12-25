---
title: Frame
description: A framed container for grouping related information.
---

::ComponentPreview{name="p-frame-1" class="**:data-[slot=preview]:w-full"}

## Installation

::Installation{name="frame"}

## Usage

::Snippet{name="frame#import"}

::Snippet{name="frame#usage"}

## API Reference

Each part takes `h` and returns its element, to chain attributes and children on. Each takes a `class`.

### Frame

The main container component for grouping related information.

### FramePanel

A panel container for frame content. A frame holds one or more, as its own children.

::Snippet{name="frame#panel"}

### FrameHeader

Header section for the frame, a `<header>`.

::Snippet{name="frame#header"}

### FrameTitle

Title text for the frame header.

::Snippet{name="frame#title"}

### FrameDescription

Description text for the frame header.

::Snippet{name="frame#description"}

### FrameFooter

Footer section for the frame, a `<footer>`.

::Snippet{name="frame#footer"}

## Examples

### Separated Panels

By default, multiple panels are separated with spacing between them.

::ComponentPreview{name="p-frame-3" class="**:data-[slot=preview]:w-full"}
