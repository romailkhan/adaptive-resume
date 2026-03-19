import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  PDFDownloadLink,
} from '@react-pdf/renderer'
import type { ResumeContent } from '#/lib/schemas'

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 11,
  },
  header: {
    textAlign: 'center',
    marginBottom: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  contactLine: {
    fontSize: 10,
    color: '#333',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    paddingBottom: 2,
    marginTop: 10,
    marginBottom: 6,
  },
  educationItem: {
    marginBottom: 6,
  },
  educationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  companySchool: {
    fontWeight: 'bold',
    fontSize: 11,
  },
  dates: {
    fontSize: 10,
    color: '#555',
  },
  subtitle: {
    fontSize: 10,
    fontStyle: 'italic',
    color: '#444',
    marginBottom: 2,
  },
  bulletList: {
    marginLeft: 12,
    marginTop: 2,
  },
  bulletItem: {
    fontSize: 10,
    marginBottom: 2,
  },
  skillsRow: {
    marginBottom: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillsLabel: {
    fontWeight: 'bold',
    marginRight: 4,
  },
})

function ResumeDocument({ resumeContent }: { resumeContent: ResumeContent }) {
  const { header, education, experience, projects, skills } = resumeContent ?? {}

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{header?.name ?? 'Your Name'}</Text>
          <Text style={styles.contactLine}>
            {header?.contactLine ?? ''}
          </Text>
        </View>

        {education?.length ? (
          <>
            <Text style={styles.sectionTitle}>Education</Text>
            {education.map((edu, i) => (
              <View key={i} style={styles.educationItem}>
                <View style={styles.educationHeader}>
                  <Text style={styles.companySchool}>{edu.school}</Text>
                  <Text style={styles.dates}>{edu.dates}</Text>
                </View>
                <Text style={styles.subtitle}>
                  {edu.degree}
                  {edu.field ? `, ${edu.field}` : ''}
                  {edu.location ? ` — ${edu.location}` : ''}
                </Text>
              </View>
            ))}
          </>
        ) : null}

        {experience?.length ? (
          <>
            <Text style={styles.sectionTitle}>Experience</Text>
            {experience.map((exp, i) => (
              <View key={i} style={styles.educationItem}>
                <View style={styles.educationHeader}>
                  <Text style={styles.companySchool}>{exp.company}</Text>
                  <Text style={styles.dates}>{exp.dates}</Text>
                </View>
                <Text style={styles.subtitle}>
                  {exp.title}
                  {exp.location ? ` — ${exp.location}` : ''}
                </Text>
                <View style={styles.bulletList}>
                  {exp.bullets?.map((b, j) => (
                    <Text key={j} style={styles.bulletItem}>
                      • {b}
                    </Text>
                  ))}
                </View>
              </View>
            ))}
          </>
        ) : null}

        {projects?.length ? (
          <>
            <Text style={styles.sectionTitle}>Projects</Text>
            {projects.map((proj, i) => (
              <View key={i} style={styles.educationItem}>
                <Text style={styles.companySchool}>
                  {proj.name}
                  {proj.techStack ? ` — ${proj.techStack}` : ''}
                </Text>
                <View style={styles.bulletList}>
                  {proj.bullets?.map((b, j) => (
                    <Text key={j} style={styles.bulletItem}>
                      • {b}
                    </Text>
                  ))}
                </View>
              </View>
            ))}
          </>
        ) : null}

        {skills && Object.keys(skills).length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>Technical Skills</Text>
            {Object.entries(skills).map(([cat, items]) => (
              <View key={cat} style={styles.skillsRow}>
                <Text style={styles.skillsLabel}>{cat}:</Text>
                <Text>
                  {Array.isArray(items) ? items.join(', ') : String(items)}
                </Text>
              </View>
            ))}
          </>
        ) : null}
      </Page>
    </Document>
  )
}

type Props = {
  resumeContent: ResumeContent
}

export default function ResumePDF({ resumeContent }: Props) {
  const fileName = `resume-${resumeContent?.header?.name?.replace(/\s+/g, '-') ?? 'resume'}.pdf`

  return (
    <PDFDownloadLink
      document={<ResumeDocument resumeContent={resumeContent ?? {} as ResumeContent} />}
      fileName={fileName}
      className="rounded-lg bg-[var(--lagoon-deep)] px-4 py-2 text-sm font-medium text-white no-underline hover:opacity-90"
    >
      {({ loading }) => (loading ? 'Preparing PDF...' : 'Download PDF')}
    </PDFDownloadLink>
  )
}
