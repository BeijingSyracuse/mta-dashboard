import { useRef, useEffect } from 'react'
import * as d3 from 'd3'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export function LineChart({ data, keys, colors, xKey, xFormat, yFormat, height = 240 }) {
  const ref = useRef()

  useEffect(() => {
    if (!data || !data.length) return
    const el = ref.current
    const { width } = el.getBoundingClientRect()
    const margin = { top: 12, right: 16, bottom: 32, left: 52 }
    const W = width - margin.left - margin.right
    const H = height - margin.top - margin.bottom

    d3.select(el).selectAll('*').remove()
    const svg = d3.select(el)
      .append('svg').attr('width', width).attr('height', height)
      .append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    const xVals = data.map(d => d[xKey])
    const allVals = keys.flatMap(k => data.map(d => d[k]))
    const yMax = d3.max(allVals) * 1.08

    const x = d3.scalePoint().domain(xVals).range([0, W]).padding(0.1)
    const y = d3.scaleLinear().domain([0, yMax]).range([H, 0]).nice()

    // Grid
    svg.append('g').attr('class', 'grid')
      .call(d3.axisLeft(y).ticks(5).tickSize(-W).tickFormat(''))
      .call(g => { g.select('.domain').remove(); g.selectAll('line').attr('stroke', 'var(--grid)').attr('stroke-dasharray', '3,3') })

    // Axes
    svg.append('g').attr('transform', `translate(0,${H})`)
      .call(d3.axisBottom(x).tickFormat(xFormat || (d => d)))
      .call(g => { g.select('.domain').attr('stroke', 'var(--grid)'); g.selectAll('text').attr('fill', 'var(--muted)').attr('font-size', 11).attr('font-family', 'DM Mono, monospace') })

    svg.append('g')
      .call(d3.axisLeft(y).ticks(5).tickFormat(yFormat || d3.format('.2s')))
      .call(g => { g.select('.domain').remove(); g.selectAll('text').attr('fill', 'var(--muted)').attr('font-size', 11).attr('font-family', 'DM Mono, monospace') })

    // Lines + area
    keys.forEach((k, i) => {
      const line = d3.line().x(d => x(d[xKey])).y(d => y(d[k])).curve(d3.curveCatmullRom)
      const area = d3.area().x(d => x(d[xKey])).y0(H).y1(d => y(d[k])).curve(d3.curveCatmullRom)

      svg.append('path').datum(data).attr('fill', colors[i]).attr('fill-opacity', 0.08).attr('d', area)
      svg.append('path').datum(data).attr('fill', 'none').attr('stroke', colors[i])
        .attr('stroke-width', 2).attr('d', line)

      svg.selectAll(`.dot-${i}`).data(data).join('circle')
        .attr('class', `dot-${i}`).attr('cx', d => x(d[xKey])).attr('cy', d => y(d[k]))
        .attr('r', 3).attr('fill', colors[i]).attr('stroke', 'var(--bg)').attr('stroke-width', 1.5)
    })
  }, [data, keys, colors, xKey, height])

  return <div ref={ref} style={{ width: '100%' }} />
}

export function BarChart({ data, xKey, yKey, color = '#378ADD', height = 300, horizontal = false }) {
  const ref = useRef()

  useEffect(() => {
    if (!data || !data.length) return
    const el = ref.current
    const { width } = el.getBoundingClientRect()
    const margin = horizontal
      ? { top: 8, right: 60, bottom: 24, left: 160 }
      : { top: 12, right: 16, bottom: 40, left: 52 }
    const W = width - margin.left - margin.right
    const H = height - margin.top - margin.bottom

    d3.select(el).selectAll('*').remove()
    const svg = d3.select(el)
      .append('svg').attr('width', width).attr('height', height)
      .append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    if (horizontal) {
      const y = d3.scaleBand().domain(data.map(d => d[xKey])).range([0, H]).padding(0.25)
      const x = d3.scaleLinear().domain([0, d3.max(data, d => d[yKey]) * 1.05]).range([0, W]).nice()

      svg.append('g').call(d3.axisLeft(y))
        .call(g => { g.select('.domain').remove(); g.selectAll('line').remove(); g.selectAll('text').attr('fill', 'var(--fg)').attr('font-size', 12).attr('font-family', 'DM Mono, monospace') })

      svg.append('g').attr('transform', `translate(0,${H})`)
        .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format('.2s')))
        .call(g => { g.select('.domain').attr('stroke','var(--grid)'); g.selectAll('text').attr('fill','var(--muted)').attr('font-size',11).attr('font-family','DM Mono, monospace') })

      svg.selectAll('rect').data(data).join('rect')
        .attr('y', d => y(d[xKey])).attr('height', y.bandwidth())
        .attr('x', 0).attr('width', d => x(d[yKey]))
        .attr('fill', (_, i) => `hsl(${210 + i * 6}, 65%, ${52 - i * 1.2}%)`)
        .attr('rx', 3)

      svg.selectAll('.val').data(data).join('text').attr('class','val')
        .attr('x', d => x(d[yKey]) + 6).attr('y', d => y(d[xKey]) + y.bandwidth() / 2 + 4)
        .attr('fill','var(--muted)').attr('font-size', 11).attr('font-family','DM Mono, monospace')
        .text(d => d3.format('.3s')(d[yKey]))
    } else {
      const x = d3.scaleBand().domain(data.map(d => d[xKey])).range([0, W]).padding(0.2)
      const y = d3.scaleLinear().domain([0, d3.max(data, d => d[yKey]) * 1.08]).range([H, 0]).nice()

      svg.append('g').attr('class','grid')
        .call(d3.axisLeft(y).ticks(5).tickSize(-W).tickFormat(''))
        .call(g => { g.select('.domain').remove(); g.selectAll('line').attr('stroke','var(--grid)').attr('stroke-dasharray','3,3') })

      svg.append('g').attr('transform',`translate(0,${H})`)
        .call(d3.axisBottom(x))
        .call(g => { g.select('.domain').attr('stroke','var(--grid)'); g.selectAll('text').attr('fill','var(--muted)').attr('font-size',11).attr('font-family','DM Mono, monospace').attr('transform','rotate(-30)').attr('text-anchor','end') })

      svg.append('g').call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('.2s')))
        .call(g => { g.select('.domain').remove(); g.selectAll('text').attr('fill','var(--muted)').attr('font-size',11).attr('font-family','DM Mono, monospace') })

      svg.selectAll('rect').data(data).join('rect')
        .attr('x', d => x(d[xKey])).attr('width', x.bandwidth())
        .attr('y', d => y(d[yKey])).attr('height', d => H - y(d[yKey]))
        .attr('fill', color).attr('rx', 3)
    }
  }, [data, xKey, yKey, color, height, horizontal])

  return <div ref={ref} style={{ width: '100%' }} />
}

export function DonutChart({ data, nameKey, valueKey, colors, size = 200 }) {
  const ref = useRef()

  useEffect(() => {
    if (!data || !data.length) return
    const el = ref.current
    d3.select(el).selectAll('*').remove()

    const r = size / 2
    const arc = d3.arc().innerRadius(r * 0.58).outerRadius(r * 0.88).cornerRadius(3)
    const pie = d3.pie().value(d => d[valueKey]).sort(null)

    const svg = d3.select(el).append('svg').attr('width', size).attr('height', size)
      .append('g').attr('transform', `translate(${r},${r})`)

    const slices = pie(data)
    svg.selectAll('path').data(slices).join('path')
      .attr('d', arc).attr('fill', (_, i) => colors[i % colors.length])
      .attr('stroke', 'var(--bg)').attr('stroke-width', 2)

    const total = d3.sum(data, d => d[valueKey])
    svg.append('text').attr('text-anchor','middle').attr('dy','-0.2em')
      .attr('font-size', 13).attr('fill','var(--muted)').attr('font-family','DM Mono, monospace').text('total')
    svg.append('text').attr('text-anchor','middle').attr('dy','1.1em')
      .attr('font-size', 15).attr('font-weight',600).attr('fill','var(--fg)').attr('font-family','DM Mono, monospace')
      .text(d3.format('.3s')(total))
  }, [data, nameKey, valueKey, colors, size])

  return <div ref={ref} style={{ display: 'flex', justifyContent: 'center' }} />
}
