"use client"

import React, { useState } from "react"
import QRCode from "qrcode.react"
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  useColorModeValue,
  Heading,
  useToast,
  IconButton,
  Tooltip,
  HStack,
  VStack,
  Textarea,
} from "@chakra-ui/react"
import { DownloadIcon, CopyIcon } from "@chakra-ui/icons"

const CustomInput = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>((props, ref) => (
  <Input {...props} ref={ref} />
))

const QRGenerator = () => {
  const [qrText, setQrText] = useState("")
  const [qrCode, setQrCode] = useState("")
  const [size, setSize] = useState(256)
  const [bgColor, setBgColor] = useState("#FFFFFF")
  const [fgColor, setFgColor] = useState("#000000")
  const toast = useToast()

  const generateQrCode = async () => {
    try {
      const qrCodeDataUrl = await QRCode.toDataURL(qrText, {
        width: size,
        height: size,
        margin: 1,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      })
      setQrCode(qrCodeDataUrl)
    } catch (error) {
      console.error("Error generating QR code:", error)
      toast({
        title: "Error generating QR code",
        description: "Please check your input and try again.",
        status: "error",
        duration: 5000,
        isClosable: true,
      })
    }
  }

  const handleDownload = () => {
    if (qrCode) {
      const link = document.createElement("a")
      link.href = qrCode
      link.download = "qrcode.png"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else {
      toast({
        title: "No QR code generated",
        description: "Please generate a QR code first.",
        status: "warning",
        duration: 5000,
        isClosable: true,
      })
    }
  }

  const handleCopy = () => {
    if (qrCode) {
      navigator.clipboard.writeText(qrCode)
      toast({
        title: "QR code URL copied",
        description: "The QR code URL has been copied to the clipboard.",
        status: "success",
        duration: 5000,
        isClosable: true,
      })
    } else {
      toast({
        title: "No QR code generated",
        description: "Please generate a QR code first.",
        status: "warning",
        duration: 5000,
        isClosable: true,
      })
    }
  }

  return (
    <Box
      bg={useColorModeValue("gray.50", "gray.800")}
      borderRadius="lg"
      boxShadow="lg"
      p={8}
      width="100%"
      maxWidth="container.md"
      mx="auto"
    >
      <Heading as="h2" size="lg" mb={6} textAlign="center">
        QR Code Generator
      </Heading>
      <VStack spacing={4} align="stretch">
        <FormControl id="qr-text">
          <FormLabel>Text to encode</FormLabel>
          <Textarea value={qrText} onChange={(e) => setQrText(e.target.value)} />
        </FormControl>

        <FormControl id="qr-size">
          <FormLabel>Size (pixels)</FormLabel>
          <CustomInput type="number" value={size} onChange={(e) => setSize(Number.parseInt(e.target.value))} />
        </FormControl>

        <FormControl id="qr-bg-color">
          <FormLabel>Background Color</FormLabel>
          <CustomInput type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
        </FormControl>

        <FormControl id="qr-fg-color">
          <FormLabel>Foreground Color</FormLabel>
          <CustomInput type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} />
        </FormControl>

        <Button colorScheme="blue" onClick={generateQrCode}>
          Generate QR Code
        </Button>
      </VStack>

      {qrCode && (
        <Box mt={8} textAlign="center">
          <img src={qrCode || "/placeholder.svg"} alt="QR Code" style={{ maxWidth: "100%", height: "auto" }} />
          <HStack justifyContent="center" mt={4}>
            <Tooltip label="Download QR Code">
              <IconButton aria-label="Download QR Code" icon={<DownloadIcon />} onClick={handleDownload} />
            </Tooltip>
            <Tooltip label="Copy QR Code URL">
              <IconButton aria-label="Copy QR Code URL" icon={<CopyIcon />} onClick={handleCopy} />
            </Tooltip>
          </HStack>
        </Box>
      )}
    </Box>
  )
}

export default QRGenerator
